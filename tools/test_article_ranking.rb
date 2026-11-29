# frozen_string_literal: true

# Run explicitly with: bundle exec ruby tools/test_article_ranking.rb
# In-memory fixtures only: no build, network access or real statistics.
require 'jekyll'
require_relative '../_plugins/article_ranking'
require_relative 'update_goatcounter_ranking'

checks = 0
assert = lambda do |condition, message|
  raise message unless condition

  checks += 1
end

PostFixture = Struct.new(:data, :date, :url)
CollectionFixture = Struct.new(:docs)
SiteFixture = Struct.new(:config, :data, :time, :posts)
now = Time.iso8601('2026-11-28T12:00:00+08:00')
old_post = PostFixture.new({ 'translation_key' => '01000001' }, now - 100 * 86_400, '/posts/legacy-slug/')
new_post = PostFixture.new({ 'translation_key' => '01000002' }, now - 86_400, '/posts/01000002/')
pinned = PostFixture.new({ 'translation_key' => '01000003', 'pin' => true }, now - 200 * 86_400, '/posts/01000003/')
hidden = PostFixture.new({ 'translation_key' => '01000004', 'hidden' => true }, now, '/posts/01000004/')
original = [old_post, new_post, pinned, hidden]
config = {
  'analytics' => { 'goatcounter' => { 'id' => 'example-site' } },
  'article_ranking' => {
    'enabled' => true, 'tracking_since' => '2026-11-28', 'utc_offset' => '+08:00'
  }
}
snapshot = {
  'schema' => 3, 'source' => 'goatcounter', 'site_code' => 'example-site',
  'tracking_since' => '2026-11-28', 'utc_offset' => '+08:00',
  'articles' => {
    '01000001' => { '2026-11-28' => { 'visits' => 100, 'tracked_visits' => 100, 'engaged' => 80 } }
  }
}
site = SiteFixture.new(config, {}, now, CollectionFixture.new(original.dup))
ranking = ArticleRanking::Ranking.new(site)
assert.call(!ranking.available?, 'Missing snapshot must fall back to chronological order')
assert.call(ranking.ordered_posts == [pinned, new_post, old_post], 'Fallback, pins or hidden filtering failed')
site.data['article_ranking'] = snapshot
ranking = ArticleRanking::Ranking.new(site)
assert.call(ranking.available?, 'Compatible GoatCounter snapshot was rejected')
assert.call(ranking.ordered_posts == [pinned, old_post, new_post], 'A popular old article must outrank a new one')
assert.call(site.posts.docs == original, 'Homepage ranking must not reorder the global post collection')
assert.call(ranking.score(old_post).between?(0, 100), 'Score escaped its expected range')
assert.call(ranking.ordered_posts.each_slice(2).to_a.flatten == [pinned, old_post, new_post], 'Sort globally before slicing pages')
translated = PostFixture.new({ 'translation_key' => '01000001', 'lang' => 'en' }, old_post.date, old_post.url)
assert.call(ranking.score(translated) == ranking.score(old_post), 'Translations must share article statistics')
config['article_ranking']['enabled'] = false
assert.call(!ArticleRanking::Ranking.new(site).available?, 'Disabling ranking must ignore the snapshot')
config['article_ranking']['enabled'] = true
snapshot['site_code'] = 'another-site'
assert.call(!ArticleRanking::Ranking.new(site).available?, 'Statistics from another site must not be used')
snapshot['site_code'] = 'example-site'
snapshot['schema'] = 1
assert.call(!ArticleRanking::Ranking.new(site).available?, 'Old-provider snapshot schemas must be rejected')
snapshot['schema'] = 3

zero_post = PostFixture.new({ 'translation_key' => '01000005' }, now, '/posts/01000005/')
assert.call((ranking.score(zero_post) - 20).abs < 0.0001, 'Zero-data smoothing and fresh-post support changed')
config['article_ranking']['weights'] = { 'heat' => 0, 'quality' => 1, 'lifetime' => 0, 'freshness' => 0 }
snapshot['articles']['01000005'] = { '2026-11-28' => { 'visits' => 1000, 'tracked_visits' => 0, 'engaged' => 0 } }
assert.call((ranking.score(zero_post) - 40).abs < 0.0001, 'Historical views without reading instrumentation must retain the default quality prior')
snapshot['articles']['01000005'] = {
  '2026-11-27' => { 'visits' => 1, 'tracked_visits' => 1, 'engaged' => 0 },
  '2026-11-28' => { 'visits' => 0, 'tracked_visits' => 0, 'engaged' => 1 }
}
assert.call((ranking.score(zero_post) - 100.0 * 9 / 21).abs < 0.0001, 'Quality counts must combine the window before clamping cross-midnight reads')
snapshot['articles']['01000005']['2026-11-28']['engaged'] = 100
assert.call(ranking.score(zero_post) < 50, 'Aggregate event mismatches must not inflate reading quality')
config['article_ranking'].delete('weights')

catalog = GoatCounterRankingImport::Catalog.new('baseurl' => '/blog')
catalog.register('translation_key' => '01000001', 'slug' => 'legacy-slug', 'lang' => 'zh-CN')
catalog.register('translation_key' => '01000001', 'slug' => 'legacy-slug', 'lang' => 'en')
catalog.register('translation_key' => '01000002', 'lang' => 'zh-CN')
catalog.register('translation_key' => '01000003', 'published' => false)
page = catalog.descriptor('path' => '/blog/posts/legacy-slug/?utm_source=test', 'event' => false)
assert.call(page == { 'article_id' => '01000001', 'metric' => 'visits' }, 'Legacy slugs, baseurl or query normalization failed')
assert.call(catalog.descriptor('path' => '/blog/en/posts/legacy-slug', 'event' => false) == page, 'English URLs must map to the shared article ID')
assert.call(catalog.descriptor('path' => '/blog/posts/01000002/', 'event' => false)['article_id'] == '01000002', 'Default numeric URL was not mapped')
assert.call(!catalog.ids.include?('01000003'), 'Unpublished articles must not enter the catalog')
tracked = catalog.descriptor('path' => 'post-view:01000001:zh-CN', 'event' => true)
read = catalog.descriptor('path' => 'post-read:01000001:en', 'event' => true)
assert.call(tracked['metric'] == 'tracked_visits' && read['metric'] == 'engaged', 'Reading event mapping failed')
assert.call(catalog.descriptor('path' => 'post-click:01000001:en', 'event' => true).nil?, 'Clicks must not be counted again as article visits')
assert.call(catalog.descriptor('path' => 'post-read:99999999:en', 'event' => true).nil?, 'Unknown article IDs must be ignored')

aggregate = GoatCounterRankingImport::Aggregator.new(1 => page, 2 => tracked, 3 => read, 4 => page)
row = lambda do |id, count|
  { 'path_id' => id, 'count' => 999, 'stats' => [{ 'day' => '2026-11-28', 'daily' => count }] }
end
day = Date.iso8601('2026-11-28')
aggregate.add([row.call(1, 4), row.call(2, 3), row.call(3, 2), row.call(4, 1)], day, day)
assert.call(aggregate.articles['01000001']['2026-11-28'] == {
  'visits' => 5, 'tracked_visits' => 3, 'engaged' => 2
}, 'Use native daily counts, merge URL/language variants, and do not double-count tracking events as views')

class StatisticsClientFixture < GoatCounterRankingImport::Client
  attr_accessor :timezone

  private

  def get(path, params = {})
    case path
    when '/api/v0/me'
      { 'user' => { 'settings' => { 'timezone' => timezone } } }
    when '/api/v0/paths'
      params.fetch(:after).zero? ? { 'paths' => [{ 'id' => 1 }], 'more' => true } :
        { 'paths' => [{ 'id' => 2 }], 'more' => false }
    when '/api/v0/stats/hits'
      params.fetch(:exclude_paths, '').empty? ? { 'hits' => [{ 'path_id' => 1 }], 'more' => true } :
        { 'hits' => [{ 'path_id' => 2 }], 'more' => false }
    else
      raise 'Unexpected fixture endpoint'
    end
  end
end
client = StatisticsClientFixture.new('example-site', 'fixture-token')
[{ 'Zone' => 'Asia/Shanghai' }, { 'zone' => 'Asia/Shanghai' },
 'Asia/Shanghai', 'CN.Asia/Shanghai'].each do |timezone|
  client.timezone = timezone
  client.verify_timezone('Asia/Shanghai')
end
assert.call(client.paths.map { |path| path['id'] } == [1, 2], 'Path ID pagination lost data')
assert.call(client.hits([1, 2], now - 86_400, now).map { |path| path['path_id'] } == [1, 2], 'Statistics pagination lost data')
['UTC', 'JP.Asia/Tokyo', nil, {}].each do |timezone|
  client.timezone = timezone
  wrong_timezone = false
  begin
    client.verify_timezone('Asia/Shanghai')
  rescue GoatCounterRankingImport::ImportError
    wrong_timezone = true
  end
  assert.call(wrong_timezone, 'Mismatched or missing timezones must not silently shift daily counts')
end

puts("Article ranking checks passed (#{checks}).")

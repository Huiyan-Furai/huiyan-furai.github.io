# frozen_string_literal: true

require 'fileutils'
require 'tmpdir'
require 'jekyll'
require_relative '../_plugins/numbered_posts'

checks = 0
assert = lambda do |condition, message|
  raise message unless condition

  checks += 1
end

# Keep disposable fixture files under tools (excluded from the published site).
Dir.mktmpdir('numbered-posts-', __dir__) do |root|
  workspace = File.realpath(File.join(__dir__, '..')).tr('\\', '/')
  resolved = File.realpath(root).tr('\\', '/')
  raise 'Fixture cleanup target is outside the workspace' unless resolved.start_with?("#{workspace}/tools/")

  write_post = lambda do |name, extra|
    path = File.join(root, '_posts', name)
    FileUtils.mkdir_p(File.dirname(path))
    File.write(path, "---\ntitle: Test article\n#{extra}\n---\nExample content.\n")
  end
  write_post.call('01000001-machine-learning-overview.md', "date: 2020-01-02 00:00:00 +0800\nslug: kept-slug")
  write_post.call('01000002-data-preprocessing.md', 'date: 2020-01-01 00:00:00 +0800')
  write_post.call('en/01000001-machine-learning-overview.md', "date: 2020-01-02 00:00:00 +0800\nslug: kept-slug\npermalink: /en/posts/:title/")
  write_post.call('01000003-future-article.md', 'date: 2999-01-01 00:00:00 +0800')
  write_post.call('01000004-private-article.md', "date: 2020-01-01 00:00:00 +0800\npublished: false")
  write_post.call('2020-01-01-legacy.md', '')
  %w[01000005.md 01000006-topic.md 01000007-four-word-topic-name.md 01000008-Upper-Case.md].each do |name|
    write_post.call(name, 'date: 2020-01-01 00:00:00 +0800')
  end
  File.write(File.join(root, 'index.md'), <<~LIQUID)
    ---
    ---
    ID: {% post_url 01000002 %}
    Legacy: {% post_url 2020-01-01-legacy %}
    English ID: {% post_url en/01000001 %}
    Full: {% post_url 01000002-data-preprocessing %}
    English full: {% post_url en/01000001-machine-learning-overview %}
    File: {% link _posts/01000002-data-preprocessing.md %}
  LIQUID

  config = Jekyll.configuration(
    'source' => root,
    'destination' => File.join(root, '_site'),
    'cache_dir' => File.join(root, '.jekyll-cache'),
    'config' => [],
    'plugins_dir' => [],
    'plugins' => [],
    'quiet' => true,
    'strict_front_matter' => true,
    'defaults' => [{ 'scope' => { 'type' => 'posts' }, 'values' => { 'permalink' => '/posts/:title/' } }]
  )
  site = Jekyll::Site.new(config)
  site.process
  documents = site.posts.docs
  assert.call(documents.size == 4, 'Two/three-word numbered, nested and legacy posts were not loaded correctly')
  numeric = documents.find { |post| post.basename == '01000002-data-preprocessing.md' }
  # Compare instants: midnight at +0800 is still the previous year in UTC.
  expected_date = Time.new(2020, 1, 1, 0, 0, 0, '+08:00')
  assert.call(numeric && numeric.date == expected_date, 'Publication date did not come from front matter')
  assert.call(numeric.url == '/posts/01000002/', 'Topic suffix leaked into the public URL')
  assert.call(File.file?(File.join(site.dest, 'posts/01000002/index.html')), 'Numeric article was not written')
  kept = documents.find { |post| post.basename == '01000001-machine-learning-overview.md' && !post.relative_path.include?('/en/') }
  assert.call(kept.url == '/posts/kept-slug/', 'Existing public slug changed')
  assert.call(documents.any? { |post| post.url == '/en/posts/kept-slug/' }, 'Nested English article or explicit slug was lost')
  html = File.read(File.join(site.dest, 'index.html'))
  assert.call(html.include?('ID: /posts/01000002/') && html.include?('Legacy: /posts/legacy/'), 'ID/legacy post_url failed')
  assert.call(html.include?('Full: /posts/01000002/'), 'Full numbered post_url failed')
  assert.call(html.include?('File: /posts/01000002/'), 'Numbered link tag failed')
  assert.call(html.include?('English ID: /en/posts/kept-slug/'), 'Explicit English ID post_url failed')
  assert.call(html.include?('English full: /en/posts/kept-slug/'), 'Explicit English full post_url failed')
  assert.call(documents.none? { |post| post.basename.start_with?('01000003-') }, 'Future article was published early')
  assert.call(documents.none? { |post| post.basename.start_with?('01000004-') }, 'Unpublished article was published')

  prefixed_site = Jekyll::Site.new(config.merge('baseurl' => '/preview'))
  prefixed_site.process
  prefixed_html = File.read(File.join(prefixed_site.dest, 'index.html'))
  assert.call(prefixed_html.include?('ID: /preview/posts/01000002/'), 'Numbered links lost baseurl')
  %w[01999999 01000002-wrong-topic].each do |reference|
    missing = Liquid::Template.parse("{% post_url #{reference} %}")
    begin
      missing.render!({}, registers: { site: site })
      raise "Missing numbered link did not fail: #{reference}"
    rescue Jekyll::Errors::PostURLError
      assert.call(true, 'Missing numbered link failed as expected')
    end
  end

  future_site = Jekyll::Site.new(config.merge('future' => true))
  future_site.reset
  future_site.read
  assert.call(future_site.posts.docs.any? { |post| post.basename.start_with?('01000003-') }, '--future did not include future article')
  assert.call(future_site.posts.docs.none? { |post| post.basename.start_with?('01000004-') }, '--future included unpublished article')

  # Renaming only the topic must leave identity-based links and URLs unchanged.
  FileUtils.mv(File.join(root, '_posts/01000002-data-preprocessing.md'), File.join(root, '_posts/01000002-renamed-topic.md'))
  renamed_site = Jekyll::Site.new(config)
  renamed_site.reset
  renamed_site.read
  renamed = renamed_site.posts.docs.find { |post| post.basename == '01000002-renamed-topic.md' }
  assert.call(renamed.url == '/posts/01000002/', 'Topic rename changed the URL')
  id_link = Liquid::Template.parse('{% post_url 01000002 %}')
  assert.call(id_link.render!({}, registers: { site: renamed_site }) == '/posts/01000002/', 'Topic rename broke ID-only reference')

  # Bare IDs resolve in the active-language post set, as filtered by bilingual.rb.
  renamed_site.posts.docs.select! { |post| post.relative_path.start_with?('_posts/en/') }
  translated_link = Liquid::Template.parse('{% post_url 01000001 %}')
  assert.call(translated_link.render!({}, registers: { site: renamed_site }) == '/en/posts/kept-slug/', 'Bare ID did not resolve to the active translation')
ensure
  [site, prefixed_site, future_site, renamed_site].compact.each { |instance| Jekyll.sites.delete(instance) }
end

puts "Numbered post checks passed: #{checks} assertions."

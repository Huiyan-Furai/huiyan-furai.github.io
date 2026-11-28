# frozen_string_literal: true

require 'date'
require 'time'
require 'jekyll-paginate'

# Only the homepage paginator is reordered. site.posts, feeds, archives, search
# and related-post selection retain their original ordering and semantics.
module ArticleRanking
  SCHEMA = 3

  class Ranking
    def initialize(site)
      @site = site
      @config = site.config.fetch('article_ranking', {})
      @snapshot = site.data['article_ranking']
      @now = site.time
      @today = @now.getlocal(@config.fetch('utc_offset', '+08:00')).to_date
    end

    def available?
      @config['enabled'] == true && @snapshot.is_a?(Hash) &&
        @snapshot['schema'] == SCHEMA && @snapshot['source'] == 'goatcounter' &&
        @snapshot['articles'].is_a?(Hash) &&
        @snapshot['site_code'] == @site.config.dig('analytics', 'goatcounter', 'id').to_s.strip.downcase &&
        @snapshot['tracking_since'] == @config['tracking_since'].to_s &&
        @snapshot['utc_offset'] == @config['utc_offset']
    end

    def ordered_posts
      posts = @site.posts.docs.reject { |post| post.data['hidden'] }
      ranked = available?
      posts.sort_by do |post|
        [post.data['pin'] == true ? 0 : 1,
         ranked && post.data['pin'] != true ? -score(post) : 0,
         -post.date.to_f, post.data['translation_key'].to_s, post.url]
      end
    end

    def score(post)
      days = @snapshot.fetch('articles').fetch(post.data['translation_key'].to_s, {})
      heat = visits = reads = lifetime = 0.0
      days.each do |day, counts|
        age = (@today - Date.iso8601(day)).to_i
        next if age.negative?

        daily_visits = [counts.fetch('visits', 0).to_f, 0].max
        daily_reads = [counts.fetch('engaged', 0).to_f, 0].max
        tracked_visits = [counts.fetch('tracked_visits', 0).to_f, 0].max
        lifetime += daily_visits
        if age < number('recent_days', 90)
          heat += daily_visits * 2.0**(-age / number('heat_half_life_days', 14))
        end
        next unless age < number('quality_days', 30)

        visits += tracked_visits
        reads += daily_reads
      end

      # Aggregate events are not individually paired visits. Clamp over the
      # whole quality window, not each day (a read can cross midnight).
      reads = [reads, visits].min
      prior = number('prior_visits', 20)
      quality = (reads + prior * number('default_read_rate', 0.4)) / (visits + prior)
      age_days = [(@now - post.date) / 86_400.0, 0].max
      freshness = 2.0**(-age_days / number('fresh_half_life_days', 14))
      weights = @config.fetch('weights', {})
      100 * (weights.fetch('heat', 0.50) * heat / (heat + number('heat_scale', 20)) +
             weights.fetch('quality', 0.25) * quality +
             weights.fetch('lifetime', 0.15) * lifetime / (lifetime + number('lifetime_scale', 200)) +
             weights.fetch('freshness', 0.10) * freshness)
    end

    private

    def number(key, fallback)
      value = Float(@config.fetch(key, fallback))
      raise ArgumentError, "article_ranking.#{key} must be positive" unless value.finite? && value.positive?

      value
    end
  end

  module Pagination
    def paginate(site, page)
      return super unless page.data['layout'] == 'home'

      posts = Ranking.new(site).ordered_posts
      pages = Jekyll::Paginate::Pager.calculate_pages(posts, site.config['paginate'].to_i)
      (1..pages).each do |number|
        pager = Jekyll::Paginate::Pager.new(site, number, posts, pages)
        if number == 1
          page.pager = pager
        else
          paginated_page = Jekyll::Page.new(site, site.source, page.dir, page.name)
          paginated_page.pager = pager
          paginated_page.dir = Jekyll::Paginate::Pager.paginate_path(site, number)
          site.pages << paginated_page
        end
      end
    end
  end

  module Filters
    # Generated independently for each language build, including legacy slugs.
    def article_tracking_index(posts)
      site = @context.registers[:site]
      posts.filter_map do |post|
        id = post['translation_key'].to_s
        next unless id.match?(/\A\d{8}\z/)

        { 'id' => id, 'path' => "#{site.baseurl}#{post['url']}", 'lang' => post['lang'] || site.config['lang'] }
      end
    end
  end
end

Jekyll::Paginate::Pagination.prepend(ArticleRanking::Pagination)
Liquid::Template.register_filter(ArticleRanking::Filters)

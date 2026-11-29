# frozen_string_literal: true

require 'date'
require 'fileutils'
require 'json'
require 'net/http'
require 'set'
require 'tempfile'
require 'time'
require 'yaml'

# Read GoatCounter's aggregate Statistics API only. No raw visitor records,
# custom session reconstruction, CSV exports or visitor IDs are required.
module GoatCounterRankingImport
  ROOT = File.expand_path('..', __dir__)
  OUTPUT = File.join(ROOT, '_data', 'article_ranking.json')
  SCHEMA = 3
  EVENT = %r{\A/?post-(view|read):(\d{8}):(zh-CN|en)\z}

  class ImportError < StandardError; end

  class Catalog
    attr_reader :ids

    def initialize(config)
      @baseurl = config.fetch('baseurl', '').to_s.delete_suffix('/')
      @paths = {}
      @ids = Set.new
    end

    def register(data)
      id = data['translation_key'].to_s
      return unless id.match?(/\A\d{8}\z/) && data['published'] != false

      slug = data['slug'] || id
      route = (data['permalink'] || '/posts/:title/').gsub(/:title|:slug/, slug)
      raise ImportError, 'Unsupported post permalink in ranking catalog' if route.include?(':')

      language_root = data['lang'] == 'en' ? '/en' : ''
      @paths[normalize("#{@baseurl}#{language_root}#{route}")] = id
      @ids << id
    end

    def descriptor(path)
      if path['event']
        match = EVENT.match(path['path'].to_s)
        return unless match && @ids.include?(match[2])

        { 'article_id' => match[2], 'metric' => match[1] == 'view' ? 'tracked_visits' : 'engaged' }
      else
        id = @paths[normalize(path['path'].to_s)]
        { 'article_id' => id, 'metric' => 'visits' } if id
      end
    end

    private

    def normalize(path)
      URI::DEFAULT_PARSER.unescape(path.split(/[?#]/, 2).first.to_s).sub(%r{/+\z}, '')
    end
  end

  class Client
    def initialize(site_code, token)
      unless site_code.match?(/\A[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\z/)
        raise ImportError, 'analytics.goatcounter.id must be the site code, not a full URL'
      end
      @base = "https://#{site_code}.goatcounter.com"
      @headers = { 'Authorization' => "Bearer #{token}", 'Accept' => 'application/json',
                   'Content-Type' => 'application/json' }
    end

    def verify_timezone(expected)
      timezone = get('/api/v0/me').dig('user', 'settings', 'timezone')
      name = timezone.is_a?(Hash) ? timezone['Zone'] || timezone['zone'] : timezone
      # GoatCounter also serializes zones as country-prefixed strings (CN.Asia/Shanghai).
      name = name.sub(/\A[A-Z]{2}\./, '') if name.is_a?(String)
      unless name == expected
        raise ImportError, "Set the GoatCounter API user's timezone to #{expected} to match the site's daily ranking buckets"
      end
    end

    def paths
      result = []
      after = 0
      loop do
        response = get('/api/v0/paths', { limit: 200, after: after })
        rows = response.fetch('paths') || []
        raise ImportError, 'Invalid GoatCounter paths response' unless rows.is_a?(Array)
        ids = rows.map { |row| Integer(row.fetch('id')) }
        unless ids.all? { |id| id > after } && ids == ids.sort && ids.uniq.size == ids.size
          raise ImportError, 'GoatCounter path pagination did not advance'
        end
        result.concat(rows)
        break unless response['more']

        raise ImportError, 'Incomplete GoatCounter paths pagination' if rows.empty?

        after = ids.last
      end
      result
    end

    def hits(path_ids, first_hour, last_hour)
      rows = []
      excluded = []
      loop do
        params = { start: first_hour.utc.iso8601, end: last_hour.utc.iso8601,
                   group: 'day', limit: 100, include_paths: path_ids.join(',') }
        params[:exclude_paths] = excluded.join(',') unless excluded.empty?
        response = get('/api/v0/stats/hits', params)
        page = response.fetch('hits') || []
        raise ImportError, 'Invalid GoatCounter daily statistics response' unless page.is_a?(Array)

        ids = page.map { |row| Integer(row.fetch('path_id')) }
        if ids.uniq.size != ids.size || ids.any? { |id| !path_ids.include?(id) || excluded.include?(id) }
          raise ImportError, 'GoatCounter statistics pagination returned duplicate or unexpected paths'
        end
        rows.concat(page)
        break unless response['more']

        raise ImportError, 'Incomplete GoatCounter statistics pagination' if ids.empty?

        excluded.concat(ids)
      end
      rows
    end

    private

    def get(path, params = {})
      uri = URI("#{@base}#{path}")
      uri.query = URI.encode_www_form(params) unless params.empty?
      attempts = 0
      begin
        attempts += 1
        now = Process.clock_gettime(Process::CLOCK_MONOTONIC)
        sleep([0.30 - (now - (@last_request || 0)), 0].max)
        @last_request = Process.clock_gettime(Process::CLOCK_MONOTONIC)
        response = Net::HTTP.start(uri.host, uri.port, use_ssl: true,
                                   open_timeout: 15, read_timeout: 60) do |http|
          http.request(Net::HTTP::Get.new(uri.request_uri, @headers))
        end
        status = response.code.to_i
        raise IOError, 'Temporary GoatCounter API failure' if status == 429 || status >= 500
        unless status == 200
          raise ImportError, "GoatCounter API returned HTTP #{status}; check the site code and token's Statistics permission"
        end

        JSON.parse(response.body)
      rescue IOError, SystemCallError, Timeout::Error
        raise if attempts >= 3

        sleep(response&.code == '429' ? 15 : 2**attempts)
        retry
      end
    end
  end

  class Aggregator
    attr_reader :articles

    def initialize(descriptors)
      @descriptors = descriptors
      @articles = {}
    end

    def add(paths, first_day, last_day)
      paths.each do |path|
        descriptor = @descriptors.fetch(Integer(path.fetch('path_id')))
        daily = path.fetch('stats')
        raise ImportError, 'GoatCounter did not return daily statistics' unless daily.is_a?(Array)

        seen_days = Set.new
        daily.each do |stat|
          day = Date.iso8601(stat.fetch('day'))
          next unless day.between?(first_day, last_day)
          raise ImportError, 'Duplicate day in GoatCounter daily statistics' unless seen_days.add?(day)

          value = Integer(stat.fetch('daily'))
          raise ImportError, 'Negative GoatCounter visit count' if value.negative?
          next if value.zero?

          id = descriptor.fetch('article_id')
          @articles[id] ||= {}
          counts = @articles[id][day.iso8601] ||= { 'visits' => 0, 'tracked_visits' => 0, 'engaged' => 0 }
          counts[descriptor.fetch('metric')] += value
        end
      end
    end
  end

  def self.run
    config = YAML.safe_load(File.read(File.join(ROOT, '_config.yml')),
                            permitted_classes: [Date, Time], aliases: true)
    ranking = config.fetch('article_ranking', {})
    return puts('Article ranking is disabled; retaining any previous snapshot.') unless ranking['enabled'] == true

    site_code = config.dig('analytics', 'goatcounter', 'id').to_s.strip.downcase
    token = ENV.fetch('GOATCOUNTER_API_TOKEN', '').strip
    if site_code.empty? || token.empty?
      return puts('::notice::Configure analytics.goatcounter.id and GOATCOUNTER_API_TOKEN; using the previous snapshot or chronological order.')
    end

    since = Date.iso8601(ranking.fetch('tracking_since').to_s)
    offset = ranking.fetch('utc_offset', '+08:00')
    # Avoid querying the live, still-changing hour. The API rounds to hours.
    cutoff = Time.at(((Time.now.to_i - 300) / 3600) * 3600).utc
    through = cutoff - 1
    last_day = through.getlocal(offset).to_date
    return puts('::notice::Tracking has not started yet; retaining any previous snapshot.') if since > last_day

    catalog = Catalog.new(config)
    Dir.glob(File.join(ROOT, '_posts', '**', '*.md')).each do |path|
      text = File.read(path, encoding: 'UTF-8')
      front_matter = text.match(/\A---\s*\r?\n(.*?)\r?\n---(?:\r?\n|\z)/m)
      next unless front_matter

      data = YAML.safe_load(front_matter[1], permitted_classes: [Date, Time], aliases: true)
      catalog.register(data) if data.is_a?(Hash)
    end

    client = Client.new(site_code, token)
    client.verify_timezone(config.fetch('timezone', 'Asia/Shanghai'))
    descriptors = client.paths.filter_map do |path|
      descriptor = catalog.descriptor(path)
      [Integer(path.fetch('id')), descriptor] if descriptor
    end.to_h
    aggregate = Aggregator.new(descriptors)
    cursor = since
    while cursor <= last_day
      chunk_last = [cursor + 30, last_day].min
      first_hour = Time.iso8601("#{cursor.iso8601}T00:00:00#{offset}")
      last_hour = [Time.iso8601("#{(chunk_last + 1).iso8601}T00:00:00#{offset}") - 3600, cutoff - 3600].min
      if first_hour <= last_hour
        descriptors.keys.each_slice(50) do |ids|
          aggregate.add(client.hits(ids, first_hour, last_hour), cursor, chunk_last)
        end
      end
      cursor = chunk_last + 1
    end

    snapshot = {
      'schema' => SCHEMA, 'source' => 'goatcounter', 'site_code' => site_code,
      'tracking_since' => since.iso8601, 'utc_offset' => offset,
      'generated_at' => Time.now.utc.iso8601, 'through' => through.utc.iso8601,
      'articles' => aggregate.articles
    }
    preserve_aggregate_history(snapshot, catalog.ids)
    if snapshot['articles'].empty?
      return puts('::notice::No matching article statistics yet; retaining chronological order until data is available.')
    end
    snapshot['articles'] = snapshot['articles'].sort.to_h.transform_values { |days| days.sort.to_h }
    FileUtils.mkdir_p(File.dirname(OUTPUT))
    Tempfile.create(['article-ranking-', '.json'], File.dirname(OUTPUT)) do |file|
      file.binmode
      file.write((JSON.pretty_generate(snapshot) + "\n").gsub("\n", "\r\n"))
      file.flush
      file.fsync
      file.close
      File.rename(file.path, OUTPUT)
    end
    puts("Updated GoatCounter ranking for #{snapshot['articles'].size} articles through #{snapshot['through']}.")
  end

  def self.preserve_aggregate_history(snapshot, known_ids)
    return unless File.file?(OUTPUT)

    old = JSON.parse(File.read(OUTPUT))
    keys = %w[schema source site_code tracking_since utc_offset]
    return unless keys.all? { |key| old[key] == snapshot[key] }

    # Keep cumulative daily aggregates if older statistics expire upstream.
    # No sessions, IP addresses, email addresses or API tokens are persisted.
    old.fetch('articles').each do |id, days|
      next unless known_ids.include?(id)

      snapshot['articles'][id] ||= {}
      days.each do |day, counts|
        fresh = snapshot['articles'][id][day] ||= { 'visits' => 0, 'tracked_visits' => 0, 'engaged' => 0 }
        %w[visits tracked_visits engaged].each do |metric|
          fresh[metric] = [fresh.fetch(metric), counts.fetch(metric, 0)].max
        end
      end
    end
  end
end

if $PROGRAM_NAME == __FILE__
  begin
    GoatCounterRankingImport.run
  rescue StandardError => error
    # Only our own safe messages are logged, never responses or credentials.
    detail = error.is_a?(GoatCounterRankingImport::ImportError) ? error.message : error.class.to_s
    warn("::warning::GoatCounter ranking update failed: #{detail}. Previous snapshot retained.")
    exit 1
  end
end

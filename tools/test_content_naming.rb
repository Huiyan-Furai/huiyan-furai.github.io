# frozen_string_literal: true

require 'date'
require 'yaml'

root = File.expand_path(ARGV[0] || File.join(__dir__, '..'))
categories = YAML.safe_load_file(File.join(root, '_data/article_categories.yml'))
raise 'Article category codes must be quoted two-digit strings' unless categories.is_a?(Hash) &&
  categories.all? do |code, category|
    code.is_a?(String) && code.match?(/\A(?!00)\d{2}\z/) && category.is_a?(Hash) &&
      category['name'].is_a?(String) && !category['name'].empty? &&
      category['description'].is_a?(String) && !category['description'].empty? &&
      category['last_sequence'].is_a?(Integer) && category['last_sequence'].between?(0, 999_999)
  end

articles = {}
topics = {}
Dir.glob('_posts/**/*', File::FNM_DOTMATCH, base: root).each do |relative|
  path = File.join(root, relative)
  next unless File.file?(path)
  next if File.basename(path) == '.placeholder'

  relative = relative.tr('\\', '/')
  match = %r{\A_posts/(en/)?((?!00)\d{2}(?!000000)\d{6})-([a-z]+(?:-[a-z]+){1,2})\.md\z}.match(relative)
  raise "Invalid article path: #{relative}" unless match

  id = match[2]
  language = match[1] ? 'en' : 'zh-CN'
  raise "Unknown article category: #{id}" unless categories.key?(id[0, 2])
  raise "Update last_sequence before allocating article #{id}" if id[2, 6].to_i > categories[id[0, 2]]['last_sequence']

  content = File.read(path, encoding: 'UTF-8')
  header = /\A---\r?\n(.*?)\r?\n---(?:\r?\n|\z)/m.match(content)
  raise "Missing front matter: #{relative}" unless header

  data = YAML.safe_load(header[1], permitted_classes: [Time, Date], aliases: false)
  raise "Invalid front matter: #{relative}" unless data.is_a?(Hash)
  raise "translation_key must be the quoted article ID: #{relative}" unless data['translation_key'] == id
  raise "Incorrect language: #{relative}" unless data['lang'] == language
  raise "Missing publication date: #{relative}" unless data['date'].is_a?(Time) || data['date'].is_a?(Date)
  raise "Missing title: #{relative}" unless data['title'].is_a?(String) && !data['title'].empty?
  %w[categories tags].each do |field|
    raise "Missing #{field}: #{relative}" unless data[field].is_a?(Array) && !data[field].empty?
  end
  key = [id, language]
  raise "Duplicate article ID and language: #{relative}" if articles.key?(key)

  articles[key] = data
  topics[key] = match[3]
end

raise 'No article files found' if articles.empty?

articles.each_key do |id, language|
  next unless language == 'en'

  raise "English article has no Chinese counterpart: #{id}" unless articles.key?([id, 'zh-CN'])
  raise "Translation filenames must share the same topic: #{id}" unless topics[[id, 'zh-CN']] == topics[[id, 'en']]
end

assets = 0
%w[assets/img/posts assets/files].each do |directory|
  Dir.glob("#{directory}/**/*", base: root).each do |relative|
    path = File.join(root, relative)
    next unless File.file?(path)

    relative = relative.tr('\\', '/')
    pattern = %r{\A#{Regexp.escape(directory)}/(\d{8})/\1-(?!000)\d{3}(?:-(?:zh-cn|en))?(?:-(?:light|dark))?(?:-[1-9]\d*w)?\.[a-z0-9]+\z}
    match = pattern.match(relative)
    raise "Invalid article asset path: #{relative}" unless match
    raise "Asset has no owning article: #{relative}" unless articles.key?([match[1], 'zh-CN'])

    assets += 1
  end
end

# Article images must use assets/img/posts/<article-id>/, not the image root.
Dir.glob('assets/img/*', base: root).each do |relative|
  path = File.join(root, relative)
  next unless File.file?(path)
  next unless File.basename(path).match?(/\A\d/)

  raise "Article image must be in assets/img/posts/<article-id>/: #{relative}"
end

puts "Content naming checks passed: #{articles.size} article files, #{assets} assets."

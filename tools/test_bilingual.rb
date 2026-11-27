# frozen_string_literal: true

require 'json'
require 'nokogiri'
require 'uri'

root = (ARGV[0] || '_site').sub(%r{/$}, '')
baseurl = (ARGV[1] || '').sub(%r{/$}, '')
checks = 0
assert = lambda do |condition, message|
  raise message unless condition

  checks += 1
end
pages = {}
Dir.glob("#{root}/**/*.html").each do |path|
  pages[path] = Nokogiri::HTML(File.read(path, encoding: 'UTF-8'))
end
%w[index.html about/index.html categories/index.html tags/index.html archives/index.html].each do |path|
  ['', 'en/'].each do |prefix|
    assert.call(pages.key?("#{root}/#{prefix}#{path}"), "Missing page: #{prefix}#{path}")
  end
end

pages.each do |path, html|
  language = path.start_with?("#{root}/en/") ? 'en' : 'zh-CN'
  assert.call(html.at('html')['lang'] == language, "Wrong language: #{path}")
  switch = html.at('.language-switch')
  assert.call(!switch.nil?, "Missing language switch: #{path}")
  links = switch.css('a')
  if links.empty?
    assert.call(language == 'zh-CN', "Missing translation link: #{path}")
    unavailable = switch.css('span[title]').find { |node| node.text == 'English' }
    assert.call(unavailable && !unavailable['title'].empty?, "Missing unavailable-translation state: #{path}")
  else
    assert.call(links.size == 1, "Invalid translation links: #{path}")
  end
  assert.call(switch.at('[aria-current]')['lang'] == language, "Wrong active language: #{path}")
  if language == 'en'
    assert.call(!html.at('main').text.match?(/\p{Han}/), "Chinese content in English page: #{path}")
    profile = html.css('.site-subtitle, .sidebar-account__bio').text
    assert.call(!profile.match?(/\p{Han}/), "Untranslated English profile: #{path}")
  end

  html.css('a[href], link[href], script[src], img[src]').each do |element|
    url = element['href'] || element['src']
    next if url.empty? || url.match?(%r{\A(?:[a-z][a-z\d+.-]*:|//)}i)

    url_path, fragment = url.split('#', 2)
    url_path = URI::DEFAULT_PARSER.unescape(url_path.split('?').first.to_s)
    target = if url_path.empty?
               path
             elsif url_path.start_with?('/')
               assert.call(url_path.start_with?("#{baseurl}/"), "Link outside baseurl: #{url}")
               "#{root}/#{url_path.delete_prefix("#{baseurl}/")}"
             else
               File.expand_path(url_path, File.dirname(path))
             end
    target = File.join(target, 'index.html') if File.directory?(target)
    assert.call(File.file?(target), "Broken link in #{path}: #{url}")
    next unless fragment && !fragment.empty? && target.end_with?('.html')

    target_html = pages[target] || Nokogiri::HTML(File.read(target, encoding: 'UTF-8'))
    id = URI::DEFAULT_PARSER.unescape(fragment)
    assert.call(target_html.css('[id]').any? { |node| node['id'] == id }, "Missing anchor in #{path}: #{url}")
  end
end

searches = ['', 'en/'].map do |prefix|
  JSON.parse(File.read("#{root}/#{prefix}assets/js/data/search.json", encoding: 'UTF-8'))
end
assert.call(searches.all? { |posts| !posts.empty? }, 'A language has no searchable articles')
searches.each_with_index do |posts, index|
  posts.each do |post|
    english = post['url'].start_with?("#{baseurl}/en/")
    assert.call(english == (index == 1), "Mixed search languages: #{post['url']}")
    target = "#{root}/#{post['url'].delete_prefix("#{baseurl}/")}index.html"
    html = pages.fetch(target)
    alternate_link = html.at('.language-switch a')
    next unless alternate_link

    alternate = alternate_link['href']
    other_path = "#{root}/#{alternate.delete_prefix("#{baseurl}/")}index.html"
    other_html = pages.fetch(other_path)
    other_link = other_html.at('.language-switch a')
    assert.call(other_link && other_link['href'] == post['url'], 'Article translation link is not reciprocal')
    assert.call(html.css('.footnotes li').size == other_html.css('.footnotes li').size, 'Translation is missing references')
  end
end
assert.call(!File.exist?("#{root}/AGENTS.md"), 'Contributor guide was published')
puts "Bilingual checks passed: #{checks} assertions across #{pages.size} pages."

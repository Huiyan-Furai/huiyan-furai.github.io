# frozen_string_literal: true

Jekyll::Hooks.register :site, :post_read do |site|
  language = site.config['lang']
  site.config['language_root'] = site.baseurl unless site.config['bilingual_child']
  site.config.merge!(site.data.fetch('i18n').fetch(language).fetch('site'))

  %w[posts tabs].each do |name|
    collection = site.collections[name]
    next unless collection

    documents = collection.docs.dup
    documents.each do |document|
      next unless document.data['lang']

      key = document.data['translation_key'] || document.basename_without_ext
      translation = documents.find do |other|
        other.data['lang'] != document.data['lang'] &&
          (other.data['translation_key'] || other.basename_without_ext) == key
      end
      document.data['alternate_url'] = translation&.url
    end
    collection.docs.reject! do |document|
      document.data['lang'] && document.data['lang'] != language
    end
  end
end

Jekyll::Hooks.register :site, :post_write do |site|
  next if site.config['bilingual_child']

  config = site.config.merge(
    'lang' => 'en',
    'baseurl' => "#{site.baseurl}/en",
    'destination' => File.join(site.dest, 'en'),
    'bilingual_child' => true,
    'incremental' => false
  )
  english = Jekyll::Site.new(config)
  begin
    english.process
  ensure
    Jekyll.sites.delete(english)
  end
end

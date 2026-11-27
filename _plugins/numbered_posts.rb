# frozen_string_literal: true

# Keep numbered files in the normal posts pipeline (feeds, archives, pagination,
# translations and future/published filtering), with dates from front matter.
module NumberedPosts
  FILENAME_MATCHER = %r{\A(?:[^/]+/)*(?<id>\d{8})-(?<topic>[a-z]+(?:-[a-z]+){1,2})\.md\z}.freeze
  POST_MATCHER = Regexp.union(Jekyll::Document::DATE_FILENAME_MATCHER, FILENAME_MATCHER)

  def read_posts(dir)
    read_publishable(dir, '_posts', POST_MATCHER)
  end
end

Jekyll::PostReader.prepend(NumberedPosts)

# The topic is a source-file label, not part of a new article's stable URL.
# Front matter is read after post_init, so an existing explicit slug still wins.
Jekyll::Hooks.register :posts, :post_init do |post|
  match = NumberedPosts::FILENAME_MATCHER.match(post.basename)
  post.data['slug'] = match[:id] if match
end

# Resolve ID-only post_url references independently of the editable topic suffix.
# Full filename references remain supported and must match the current topic.
module NumberedPostComparer
  def initialize(name)
    normalized = name.delete_prefix('/')
    match = %r{\A(?<language>en/)?(?<id>\d{8})(?:-(?<topic>[a-z]+(?:-[a-z]+){1,2}))?\z}.match(normalized)
    return super unless match

    @name = name
    @numbered_reference = match
  end

  def ==(other)
    return super unless @numbered_reference
    return false if @numbered_reference[:language] && !other.relative_path.start_with?('_posts/en/')

    candidate = NumberedPosts::FILENAME_MATCHER.match(other.basename)
    candidate && candidate[:id] == @numbered_reference[:id] &&
      (!@numbered_reference[:topic] || candidate[:topic] == @numbered_reference[:topic])
  end

  def deprecated_equality(other)
    @numbered_reference ? false : super
  end
end

Jekyll::Tags::PostComparer.prepend(NumberedPostComparer)

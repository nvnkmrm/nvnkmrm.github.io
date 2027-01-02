/**
 * Convert a filename to a URL-safe slug
 * Example: "My Blog Post.md" -> "my-blog-post"
 */
export function createSlug(filename: string): string {
  const name = filename.replace(/\.md$/, "");
  const topicName = name.replace(/^\d+[-_]+/, "");

  return topicName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // Replace non-alphanumeric with hyphens
    .replace(/^-+|-+$/g, ""); // Remove leading/trailing hyphens
}

/**
 * Strip a legacy numeric prefix from a URL slug.
 * Example: "04-claude-learning" -> "claude-learning"
 */
export function stripLeadingNumber(slug: string): string {
  return slug.replace(/^\d+[-_]+/, "");
}

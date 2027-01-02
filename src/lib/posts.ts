import type { BlogPost, BlogPostPreview } from "../types/blog";
import blogPostIndex from "virtual:blog-post-index";

const postContentModules = import.meta.glob<string>(
  "../content/blog/**/*.md",
  {
    query: "?raw",
    import: "default",
  },
);
const postIndex = blogPostIndex;
const postPreviews: BlogPostPreview[] = postIndex.map((post) => ({
  title: post.title,
  description: post.description,
  date: post.date,
  tags: post.tags,
  author: post.author,
  slug: post.slug,
  readingTime: post.readingTime,
}));

/**
 * Get all blog posts as previews (without full content)
 * Posts are sorted by date (newest first)
 */
export function getAllPosts(): BlogPostPreview[] {
  return postPreviews;
}

/**
 * Get a single blog post by slug
 * Returns null if post not found
 */
export async function getPostBySlug(
  slug: string,
): Promise<BlogPost | null> {
  const post = postIndex.find((entry) => entry.slug === slug);
  if (!post) return null;

  const loadContent = postContentModules[post.sourcePath];
  if (!loadContent) {
    throw new Error(`Markdown content module not found for "${slug}"`);
  }

  const markdown = await loadContent();
  const { content } = (await import("./markdown")).parseMarkdown(markdown);
  return {
    title: post.title,
    description: post.description,
    date: post.date,
    tags: post.tags,
    author: post.author,
    slug: post.slug,
    readingTime: post.readingTime,
    content,
  };
}

/**
 * Get all unique tags from all blog posts
 */
export function getAllTags(): string[] {
  return Array.from(new Set(postPreviews.flatMap((post) => post.tags))).sort();
}

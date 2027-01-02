import type { BlogPostPreview } from "../types/blog";

export function getBlogPostPreviewFromState(
  state: unknown,
): BlogPostPreview | undefined {
  if (!state || typeof state !== "object" || !("postPreview" in state)) {
    return undefined;
  }

  const value = state.postPreview;
  if (!value || typeof value !== "object") return undefined;

  const preview = value as Record<string, unknown>;
  const { title, description, date, tags, author, slug, readingTime } =
    preview;
  if (
    typeof title !== "string" ||
    typeof description !== "string" ||
    typeof date !== "string" ||
    !Array.isArray(tags) ||
    !tags.every((tag): tag is string => typeof tag === "string") ||
    typeof author !== "string" ||
    typeof slug !== "string" ||
    typeof readingTime !== "number" ||
    !Number.isFinite(readingTime)
  ) {
    return undefined;
  }

  return { title, description, date, tags, author, slug, readingTime };
}

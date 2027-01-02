import type { LoaderFunctionArgs } from "react-router-dom";
import { getPostBySlug } from "../lib/posts";

export function loadBlogPost({ params }: LoaderFunctionArgs) {
  if (!params.slug) return null;

  return getPostBySlug(params.slug);
}

import type { LoaderFunctionArgs } from "react-router-dom";
import { getPostBySlug } from "../lib/posts";

export function loadBlogPost({ params }: LoaderFunctionArgs) {
  return params.slug ? getPostBySlug(params.slug) : null;
}

import { redirect, type LoaderFunctionArgs } from "react-router-dom";
import { getPostBySlug } from "../lib/posts";
import { stripLeadingNumber } from "../utils/slug";

export async function loadBlogPost({ params }: LoaderFunctionArgs) {
  if (!params.slug) return null;

  const canonicalSlug = stripLeadingNumber(params.slug);
  if (canonicalSlug !== params.slug) {
    return redirect(`/blog/${canonicalSlug}`);
  }

  return getPostBySlug(params.slug);
}

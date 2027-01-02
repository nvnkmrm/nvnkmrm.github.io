import { redirect, type LoaderFunctionArgs } from "react-router-dom";
import { getPostBySlug } from "../lib/posts";
import { stripLeadingNumber } from "../utils/slug";

export async function loadBlogPost({ params }: LoaderFunctionArgs) {
  if (!params.slug) return null;

  const post = await getPostBySlug(params.slug);
  if (post) return post;

  const canonicalSlug = stripLeadingNumber(params.slug);
  if (canonicalSlug === params.slug) return null;

  const canonicalPost = await getPostBySlug(canonicalSlug);
  return canonicalPost ? redirect(`/blog/${canonicalSlug}`) : null;
}

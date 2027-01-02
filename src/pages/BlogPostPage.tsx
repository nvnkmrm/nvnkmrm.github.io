import { Navigate, useLoaderData } from "react-router-dom";
import BlogPostArticle from "../components/BlogPostArticle";
import type { BlogPost } from "../types/blog";

export default function BlogPostPage() {
  const post = useLoaderData() as BlogPost | null;
  if (!post) return <Navigate to="/404" replace />;
  return <BlogPostArticle key={post.slug} post={post} />;
}

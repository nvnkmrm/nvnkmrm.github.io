import { Navigate, useParams } from "react-router-dom";
import BlogPostArticle from "../components/BlogPostArticle";
import { getPostBySlug } from "../lib/posts";

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) {
    return <Navigate to="/blog" replace />;
  }

  const post = getPostBySlug(slug);

  if (!post) {
    return <Navigate to="/404" replace />;
  }

  return <BlogPostArticle key={post.slug} post={post} />;
}

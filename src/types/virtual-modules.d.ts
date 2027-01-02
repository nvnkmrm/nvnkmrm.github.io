declare module "virtual:blog-post-index" {
  interface BlogPostIndexEntry {
    title: string;
    description: string;
    date: string;
    tags: string[];
    author: string;
    slug: string;
    readingTime: number;
    sourcePath: string;
  }

  const posts: BlogPostIndexEntry[];
  export default posts;
}

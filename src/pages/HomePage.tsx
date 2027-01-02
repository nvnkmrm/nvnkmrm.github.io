import { getAllPosts, getAllTags } from "../lib/posts";
import HomeHero from "../components/HomeHero";
import HomeRecentPosts from "../components/HomeRecentPosts";

export default function HomePage() {
  const posts = getAllPosts();

  return (
    <>
      <HomeHero
        postCount={posts.length}
        featuredTags={getAllTags().slice(0, 4)}
      />
      <HomeRecentPosts posts={posts.slice(0, 3)} />
    </>
  );
}

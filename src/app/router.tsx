import { createBrowserRouter } from "react-router-dom";
import RootLayout from "../layouts/RootLayout";
import HomePage from "../pages/HomePage";

/**
 * Application router configuration
 * Uses browser-based routing with clean URLs
 * URLs will be: /, /blog, /blog/post-slug, /about
 */
export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    hydrateFallbackElement: <RootLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "blog",
        lazy: () =>
          import("../layouts/BlogLayout").then(({ default: Component }) => ({
            Component,
          })),
        children: [
          {
            index: true,
            lazy: () =>
              import("../pages/BlogListPage").then(
                ({ default: Component }) => ({ Component }),
              ),
          },
          {
            path: ":slug",
            lazy: async () => {
              const [{ default: Component }, { loadBlogPost }] =
                await Promise.all([
                  import("../pages/BlogPostPage"),
                  import("../pages/blogPostLoader"),
                ]);
              return { Component, loader: loadBlogPost };
            },
          },
        ],
      },
      {
        path: "about",
        lazy: () =>
          import("../pages/AboutPage").then(({ default: Component }) => ({
            Component,
          })),
      },
      {
        path: "*",
        lazy: () =>
          import("../pages/NotFoundPage").then(({ default: Component }) => ({
            Component,
          })),
      },
    ],
  },
]);

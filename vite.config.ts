import { readFileSync, readdirSync } from "node:fs";
import { extname, relative, resolve, sep } from "node:path";
import matter from "gray-matter";
import { defineConfig } from "vite";
import type { Plugin, ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import type { BlogFrontmatter, BlogPostPreview } from "./src/types/blog";
import { calculateReadingTime } from "./src/utils/readingTime";
import { createSlug } from "./src/utils/slug";

interface BlogPostIndexEntry extends BlogPostPreview {
  sourcePath: string;
}

const blogContentRoot = resolve("src/content/blog");
const blogIndexModuleId = "virtual:blog-post-index";
const resolvedBlogIndexModuleId = `\0${blogIndexModuleId}`;

function getBlogMarkdownFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) return getBlogMarkdownFiles(path);
    return entry.isFile() && extname(entry.name) === ".md" ? [path] : [];
  });
}

function readBlogFrontmatter(data: unknown, file: string): BlogFrontmatter {
  if (!data || typeof data !== "object") {
    throw new Error(`Invalid frontmatter in ${relative(blogContentRoot, file)}`);
  }

  const values = data as Record<string, unknown>;
  const { title, description, date, tags, author } = values;
  if (
    typeof title !== "string" ||
    typeof description !== "string" ||
    typeof date !== "string" ||
    !Number.isFinite(Date.parse(date)) ||
    !Array.isArray(tags) ||
    !tags.every((tag): tag is string => typeof tag === "string") ||
    typeof author !== "string"
  ) {
    throw new Error(
      `Invalid blog post metadata in ${relative(blogContentRoot, file)}`,
    );
  }

  return { title, description, date, tags, author };
}

function blogPostIndexPlugin(): Plugin {
  return {
    name: "blog-post-index",
    resolveId(id) {
      return id === blogIndexModuleId ? resolvedBlogIndexModuleId : undefined;
    },
    load(id) {
      if (id !== resolvedBlogIndexModuleId) return;

      const posts: BlogPostIndexEntry[] = getBlogMarkdownFiles(
        blogContentRoot,
      )
        .sort()
        .map((file) => {
          this.addWatchFile(file);
          const parsed = matter(readFileSync(file, "utf8"));
          const frontmatter = readBlogFrontmatter(parsed.data, file);
          const relativePath = relative(blogContentRoot, file)
            .split(sep)
            .join("/");

          return {
            ...frontmatter,
            slug: createSlug(file.split(sep).pop() ?? ""),
            readingTime: calculateReadingTime(parsed.content),
            sourcePath: `../content/blog/${relativePath}`,
          };
        });

      posts.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );

      return `export default ${JSON.stringify(posts)};`;
    },
    configureServer(server: ViteDevServer) {
      server.watcher.add(blogContentRoot);
      const reloadBlogIndex = (file: string) => {
        if (
          !file.startsWith(`${blogContentRoot}${sep}`) ||
          extname(file) !== ".md"
        ) {
          return;
        }

        const module = server.moduleGraph.getModuleById(
          resolvedBlogIndexModuleId,
        );
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: "full-reload" });
      };

      server.watcher.on("add", reloadBlogIndex);
      server.watcher.on("change", reloadBlogIndex);
      server.watcher.on("unlink", reloadBlogIndex);
    },
  };
}

export default defineConfig({
  plugins: [blogPostIndexPlugin(), react(), svgr()],
  base: "/",
  build: {
    outDir: "build",
    emptyOutDir: true,
  },
  define: {
    global: "globalThis",
  },
  resolve: {
    alias: {
      buffer: "buffer",
    },
  },
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: "globalThis",
      },
    },
  },
});

import { SITE_URL } from "../config/site";
import { createSlug } from "./slug";

export function resolveBlogPostLink(href: string | undefined): string | undefined {
  if (!href) return href;

  const match = href.match(/^(?:\.\/)?([^/]+\.md)(#.*)?$/i);
  if (!match) return href;

  const [, filename, hash = ""] = match;
  const url = new URL(`/blog/${createSlug(filename)}`, SITE_URL);
  url.hash = hash.slice(1);
  return url.toString();
}

# Sitemap and RSS feed

**Priority:** P3  
**Area:** Discoverability, subscriptions  
**Related code:** `src/content/blog/`, `public/`

## User story

As a search engine or blog reader, I want a sitemap and RSS feed so that I can
discover new articles and keep up with the site's content.

## Acceptance criteria

- [ ] The production build emits a sitemap containing canonical public pages
  and published articles.
- [ ] The production build emits a valid RSS feed with article titles, URLs,
  publication dates, and summaries.
- [ ] Generated URLs use the configured production origin, not a local
  development address.
- [ ] The feed is discoverable through an RSS link in the site metadata or
  navigation.


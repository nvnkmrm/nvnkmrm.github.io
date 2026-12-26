# Related articles

**Priority:** P2  
**Area:** Reading experience, content discovery  
**Related code:** `src/pages/BlogPostPage.tsx`, `src/lib/posts.ts`

## User story

As a reader, I want recommendations related to the article I'm reading so
that I can discover other useful posts on the same subject.

## Acceptance criteria

- [ ] A related-articles section appears after the article when suitable
  recommendations exist.
- [ ] Recommendations are selected using shared tags or another transparent,
  deterministic content signal.
- [ ] The current article is never recommended to itself.
- [ ] Each recommendation provides a title and concise context.
- [ ] The section is omitted when there are no suitable recommendations.


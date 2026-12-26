# Article update dates

**Priority:** P3  
**Area:** Content trust  
**Related code:** `src/types/blog.ts`, `src/pages/BlogPostPage.tsx`

## User story

As a reader, I want to know when an article was last updated so that I can
judge how current its guidance is.

## Acceptance criteria

- [ ] An article can optionally specify an updated date independently of its
  original publication date.
- [ ] The updated date is shown only when present and differs from the
  publication date.
- [ ] Both dates use semantic time elements with machine-readable values.
- [ ] Existing articles without an updated date render as before.


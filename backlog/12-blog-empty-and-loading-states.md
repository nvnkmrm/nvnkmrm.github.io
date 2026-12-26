# Blog empty and loading states

**Priority:** P3  
**Area:** Feedback, resilience  
**Related code:** `src/pages/BlogListPage.tsx`

## User story

As a reader, I want clear feedback when no posts match my search or while
posts are being loaded so that I understand what the page is doing.

## Acceptance criteria

- [ ] A search with no matches explains that no posts were found and offers a
  way to clear the search or filters.
- [ ] The existing no-posts state remains helpful when the collection is
  empty.
- [ ] If post loading becomes asynchronous, a loading state is shown until
  results are available.
- [ ] Loading feedback does not flash for the current synchronous content
  source.


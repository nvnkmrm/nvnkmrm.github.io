# Keyboard accessibility

**Priority:** P3  
**Area:** Accessibility  
**Related code:** `src/layouts/RootLayout.tsx`, `src/components/Header.tsx`,
`src/components/PostCard.tsx`

## User story

As a visitor using a keyboard or assistive technology, I want to move through
the site and identify my current control so that I can use all core features
without a pointer.

## Acceptance criteria

- [ ] A skip link appears on keyboard focus and moves focus to the main
  content.
- [ ] Interactive elements have a visible focus indicator with sufficient
  contrast.
- [ ] Focus order follows the visual and reading order.
- [ ] Focus indicators are not clipped by card or container overflow.
- [ ] Navigation state is conveyed semantically, including the active page.


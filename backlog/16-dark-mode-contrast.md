# Dark mode contrast

**Priority:** P3  
**Area:** Accessibility, visual design  
**Related code:** `src/theme/colors.ts`, `src/theme/theme.ts`

## User story

As a visitor using either color mode, I want text and interactive elements to
remain easy to distinguish so that I can read and navigate comfortably.

## Acceptance criteria

- [ ] Text, controls, borders, and focus indicators are checked in both color
  modes against WCAG contrast requirements appropriate to their role.
- [ ] Any failing color combinations are corrected without changing the
  established theme unnecessarily.
- [ ] Text over the hero gradient remains legible across supported viewport
  sizes.
- [ ] Theme contrast is verified with an automated check or documented manual
  audit.


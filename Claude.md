# Todo App Project

## Overview

A simple, accessible, performant todo list application built with vanilla HTML, CSS, and JavaScript. No frameworks or libraries. Designed to achieve perfect Lighthouse scores.

## Project Structure

```
todo-app/
├── index.html        # Semantic HTML with ARIA
├── styles.css        # Minified production CSS
├── styles.dev.css    # Readable CSS with design tokens
├── script.js         # Minified production JavaScript
├── script.dev.js     # Readable JavaScript
├── TESTING.md        # Testing guide with DevTools/Lighthouse instructions
└── Claude.md         # This file
```

## Tech Stack

- **HTML5**: Semantic markup, ARIA attributes
- **CSS3**: Custom properties (design tokens), Flexbox, media queries
- **Vanilla JavaScript**: ES5-compatible, IIFE pattern, "use strict"
- **Storage**: localStorage for persistence
- **Build**: terser (JS minification), clean-css-cli (CSS minification)

---

## Phase 1: Model (Complete Specification)

### Entities/Components

- **HTML structure**: Doctype, html with lang="en", head (title, meta description, viewport, external CSS link), body (header with app title, main with todo form and list, footer with copyright)
- **CSS**: External file for styles (responsive layout via flex/grid and media queries, no inline styles)
- **JavaScript**: External file for functionality (add/remove/edit/toggle todos, localStorage persistence, focus management, screen reader announcements)
- **UI Elements**: Input field for new todos, add button (disabled when empty), unordered list for todos, delete button per item, edit button per item, toggle checkbox per item, progress counter, filter buttons (All/Active/Completed), clear completed button, empty state message, inline error message, undo toast, aria-live announcement region

### Design Requirements

#### Visual Hierarchy
- Clear focal point: Input form is primary action, visually prominent
- Logical reading order: Header → form → filters/progress → list → footer
- Size hierarchy: H1 largest, form elements prominent, secondary controls smaller
- Whitespace: Generous padding/margins; minimum 1rem between major sections, 0.5rem between related elements

#### Typography
- System font stack: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- Limited type scale: 3-4 sizes (1.5rem h1, 1rem body, 0.875rem secondary)
- Line height: 1.5 for body, 1.2 for headings
- Font weights: 400 body, 600 labels/emphasis, 700 headings only
- No uppercase except single-word buttons

#### Color Palette
| Token | Value | Usage |
|-------|-------|-------|
| --color-bg | #ffffff | Background |
| --color-text-primary | #1a1a1a | Primary text |
| --color-text-secondary | #555555 | Muted text |
| --color-border | #e0e0e0 | Borders/dividers |
| --color-interactive | #2563eb | Primary buttons, focus |
| --color-interactive-hover | #1d4ed8 | Button hover |
| --color-destructive | #dc2626 | Delete, errors |
| --color-destructive-hover | #b91c1c | Delete hover |
| --color-success | #16a34a | Completion accents |
| --color-disabled | #9ca3af | Disabled states |
| --color-placeholder | #9ca3af | Input placeholder |
| --color-hover-bg | #f9fafb | List item hover |

#### Spacing System
- Base unit: 0.25rem (4px)
- Scale: 0.5rem, 0.75rem, 1rem, 1.5rem, 2rem
- Component padding: 0.75rem–1rem
- Section spacing: 1.5rem–2rem

#### Component Styling
- **Buttons**: border-radius 6px, min-height 44px, clear hover/focus/active/disabled states
- **Inputs**: 2px border, focus ring with box-shadow, error state with red border
- **List items**: border-bottom separator, hover background tint
- **Checkboxes**: accent-color matching primary blue, 44px tap target

#### Visual Feedback
- Transitions: 150-200ms ease-out
- Respect `prefers-reduced-motion`
- Highlight animation on new/restored items
- Toast slide-in from bottom

### Functional Requirements

#### Core Features
- Add todo on button click or Enter
- Button disabled when input empty/whitespace
- Delete with undo toast (5 second window)
- Toggle done state via checkbox
- Edit via button or double-click (inline)
- Filter: All / Active / Completed
- Clear completed (batch delete)
- Progress indicator: "X of Y completed"
- localStorage persistence

#### Focus Management
- After add: focus returns to input
- After delete: focus moves to next todo or input if empty
- After edit cancel: re-render maintains position

#### Screen Reader Announcements
- "Todo added: [text]"
- "Todo deleted: [text]"
- "Marked complete: [text]"
- "Marked incomplete: [text]"
- "Restored: [text]"
- "[N] completed todo(s) cleared"

#### Error Handling
- Empty input: inline error message, aria-invalid="true"
- Error clears on valid input
- localStorage errors fail silently

### Accessibility Requirements

- Semantic HTML landmarks (header, main, footer)
- Single h1, logical heading hierarchy
- ARIA: aria-label, aria-live="polite", aria-pressed, aria-checked, aria-invalid, aria-describedby, aria-required
- Keyboard: Tab navigation, Enter/Space activation, Escape cancels
- Focus indicators: 2px outline, 3:1 contrast minimum
- Color contrast: 4.5:1 minimum (WCAG AA)
- Touch targets: 44x44px minimum
- Reduced motion: disable animations via media query

### Constraints

- **Performance**: <50KB total, defer JS, no blocking resources
- **No libraries**: Vanilla only, no frameworks/iframes/external APIs
- **CSS nesting**: Maximum 3 levels
- **Security**: textContent only (never innerHTML with user data)
- **Cross-browser**: ES5-compatible, no modern-only APIs without fallbacks

### Testing Requirements

#### Lighthouse Scores (Minimum)
- Performance: ≥95
- Accessibility: 100
- Best Practices: 100
- SEO: 100

#### DevTools Validation
- **Network**: Total <15KB, all 200 status
- **Performance**: No long tasks, CLS=0, FCP <1s
- **Console**: Zero errors/warnings
- **Accessibility**: Full tree, proper roles/labels
- **Application**: localStorage working

See `TESTING.md` for complete testing checklist.

---

## Phase 2: Implementation Guidelines

### Making Changes

1. **Edit dev files**: Modify `styles.dev.css` and `script.dev.js`
2. **Minify**: Run build commands
3. **Test**: Run Lighthouse audit
4. **Verify**: Check all functional tests pass

### Build Commands

```bash
# Install dependencies (first time)
npm install terser clean-css-cli --save-dev

# Minify JavaScript
npx terser script.dev.js -c -m -o script.js

# Minify CSS
npx cleancss -o styles.css styles.dev.css
```

### Code Style

#### JavaScript
- IIFE wrapper with "use strict"
- `var` for ES5 compatibility
- Named functions (no arrow functions in dev file for clarity)
- No global variables
- Use textContent, never innerHTML with user data

#### CSS
- CSS custom properties for design tokens
- Mobile-first media queries
- BEM-lite naming (.todo-text, .edit-btn)
- Logical property grouping with comments

#### HTML
- Semantic elements (header, main, footer, form, ul, li)
- All interactive elements need accessible names
- Labels linked to inputs
- ARIA where native semantics insufficient

### Adding Features

When adding new features, ensure:

1. **Accessibility**: ARIA attributes, keyboard support, announcements
2. **Design**: Uses design tokens, follows spacing system
3. **Performance**: No unnecessary DOM operations
4. **Testing**: Update TESTING.md with new test cases

### Common Tasks

#### Add a new button
```html
<button type="button" class="btn-class" aria-label="Accessible name">Label</button>
```
```css
.btn-class {
  min-height: var(--min-tap-target);
  padding: var(--space-md) var(--space-base);
  /* ... standard button styles */
}
```

#### Add a new announcement
```javascript
announce("Action completed: " + details);
```

#### Add a new design token
```css
:root {
  --new-token: value;
}
```

---

## Quality Checklist

Before committing changes:

- [ ] `script.dev.js` has no syntax errors
- [ ] CSS uses design tokens (no magic numbers)
- [ ] All interactive elements have focus styles
- [ ] All interactive elements have hover states
- [ ] Keyboard navigation works
- [ ] Screen reader announcements fire
- [ ] Lighthouse scores meet minimums
- [ ] Console has zero errors
- [ ] Files minified and sizes checked

---

## File Size Budget

| File | Budget | Current |
|------|--------|---------|
| index.html | <3KB | 1.7KB |
| styles.css | <15KB | 8.6KB |
| script.js | <10KB | 4.8KB |
| **Total** | **<50KB** | **15.2KB** |

---

## References

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [MDN ARIA](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA)
- [Lighthouse Scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring/)

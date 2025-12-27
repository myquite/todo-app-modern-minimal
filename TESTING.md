# Todo App Testing Guide

This guide provides step-by-step instructions to validate the todo app against all requirements using Chrome DevTools and Lighthouse.

---

## Quick Start

1. Open `index.html` in Chrome (use a local server for best results)
2. Open DevTools: `Cmd+Option+I` (Mac) or `Ctrl+Shift+I` (Windows)
3. Run tests in order below

---

## 1. Lighthouse Audit

### Setup
1. Open DevTools → **Lighthouse** tab
2. Configure:
   - Mode: **Navigation**
   - Device: **Mobile**
   - Categories: Check all (Performance, Accessibility, Best Practices, SEO)
3. Click **Analyze page load**

### Expected Scores
| Category | Minimum | Target |
|----------|---------|--------|
| Performance | ≥95 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |

### Pass Criteria
- [ ] All scores meet minimums
- [ ] Zero failing audits
- [ ] No accessibility issues flagged
- [ ] No SEO issues flagged

---

## 2. Performance Testing

### 2.1 Network Panel
1. Open DevTools → **Network** tab
2. Check **Disable cache**
3. Refresh page (`Cmd+Shift+R`)

**Verify:**
- [ ] Total transfer size < 15KB
- [ ] All resources return 200 status
- [ ] No 404 errors
- [ ] 3 resources load: index.html, styles.css, script.js

### 2.2 Performance Panel
1. Open DevTools → **Performance** tab
2. Click record (⏺), refresh page, stop recording

**Verify:**
- [ ] No long tasks (>50ms red bars) during initial render
- [ ] First Contentful Paint < 1s
- [ ] No forced synchronous layouts (yellow warnings)
- [ ] Total blocking time minimal

### 2.3 Interaction Performance
1. Start new Performance recording
2. Add 3 todos, delete 1, toggle 1
3. Stop recording

**Verify:**
- [ ] No dropped frames during interactions
- [ ] Main thread not blocked (no long red bars)
- [ ] Smooth 60fps during animations

### 2.4 Layout Shift Testing
1. Open DevTools → **Rendering** tab (via ⋮ menu → More tools)
2. Enable **Layout Shift Regions**
3. Refresh page and interact

**Verify:**
- [ ] No unexpected blue flashes (layout shifts)
- [ ] CLS = 0 (check in Lighthouse report)

---

## 3. Accessibility Testing

### 3.1 Accessibility Tree
1. Open DevTools → **Elements** tab
2. Select **Accessibility** pane (in right sidebar)
3. Inspect each interactive element

**Verify:**
- [ ] All buttons have accessible names
- [ ] All inputs have labels
- [ ] Landmarks present: banner, main, contentinfo
- [ ] No "missing required attributes" warnings
- [ ] aria-live regions configured correctly

### 3.2 Keyboard Navigation
Test without using mouse:

| Action | Keys | Expected Result |
|--------|------|-----------------|
| Navigate forward | Tab | Focus moves through: input → Add → filters → todos → Clear |
| Navigate backward | Shift+Tab | Focus reverses correctly |
| Submit todo | Enter (in input) | Todo added, focus returns to input |
| Toggle checkbox | Space | Todo toggled, announced |
| Click button | Enter or Space | Button activated |
| Cancel edit | Escape | Edit cancelled, original text restored |

**Verify:**
- [ ] Focus visible on every element (blue ring)
- [ ] Logical tab order
- [ ] No keyboard traps
- [ ] After delete: focus moves to next todo or input
- [ ] After add: focus returns to input

### 3.3 Color Contrast
1. Open DevTools → **CSS Overview** (via ⋮ menu → More tools)
2. Click **Capture overview**
3. Check **Colors** section

**Verify:**
- [ ] All text meets 4.5:1 contrast ratio
- [ ] No contrast warnings in Lighthouse
- [ ] Focus indicators meet 3:1 ratio

### 3.4 Reduced Motion
1. Open DevTools → **Rendering** tab
2. Enable **Emulate CSS media feature prefers-reduced-motion**
3. Set to **reduce**
4. Add a todo

**Verify:**
- [ ] No animations play
- [ ] Highlight effect disabled
- [ ] Toast appears without animation

---

## 4. Responsive Testing

### Device Toolbar
1. Open DevTools → Click device toolbar icon (📱) or `Cmd+Shift+M`
2. Test at each breakpoint:

| Width | Expected Layout |
|-------|-----------------|
| 320px | Form stacked vertically, full-width buttons |
| 375px | Same as 320px |
| 414px | Same as 320px |
| 599px | Same as 320px (just below breakpoint) |
| 600px | Form horizontal (input + button side by side) |
| 768px | Same as 600px |
| 1024px | Same as 600px, max-width: 600px centered |
| 1440px | Same as 1024px |

**Verify at each breakpoint:**
- [ ] No horizontal scrolling
- [ ] All text readable (no truncation)
- [ ] Touch targets ≥ 44px
- [ ] No overlapping elements
- [ ] Proper spacing maintained

---

## 5. Functional Testing

### 5.1 Add Todo
| Test | Steps | Expected |
|------|-------|----------|
| Add valid | Type "Buy milk", Enter | Todo appears, highlighted, "Todo added" announced |
| Add empty | Click Add with empty input | Error shows, input marked invalid, focus stays |
| Clear error | Type after error | Error clears, button enables |

### 5.2 Toggle Todo
| Test | Steps | Expected |
|------|-------|----------|
| Complete | Click checkbox | Strikethrough, checkbox checked, "Marked complete" announced |
| Uncomplete | Click checked checkbox | Strikethrough removed, "Marked incomplete" announced |

### 5.3 Delete Todo
| Test | Steps | Expected |
|------|-------|----------|
| Delete | Click Delete | Todo removed, toast shows, "Todo deleted" announced |
| Undo | Click Undo within 5s | Todo restored, highlighted, "Restored" announced |
| Auto-dismiss | Wait 5s | Toast disappears |

### 5.4 Edit Todo
| Test | Steps | Expected |
|------|-------|----------|
| Edit button | Click Edit | Inline input appears, text selected |
| Double-click | Double-click text | Same as Edit button |
| Save | Type new text, Enter | Updated, "Todo updated" announced |
| Cancel | Press Escape | Original text restored |
| Blur save | Click outside | Changes saved |

### 5.5 Filters
| Test | Steps | Expected |
|------|-------|----------|
| All | Click All | All todos visible |
| Active | Click Active | Only incomplete visible |
| Completed | Click Completed | Only complete visible |
| Empty active | Complete all, click Active | "No active todos!" message |
| Empty completed | Delete completed, click Completed | "No completed todos!" message |

### 5.6 Clear Completed
| Test | Steps | Expected |
|------|-------|----------|
| Visible | Complete a todo | "Clear completed" button appears |
| Clear | Click Clear completed | Completed removed, count announced |
| Hidden | No completed todos | Button hidden |

### 5.7 Persistence
| Test | Steps | Expected |
|------|-------|----------|
| Persist | Add todos, refresh | Todos still present |
| Clear storage | DevTools → Application → Storage → Clear | Empty state on refresh |

---

## 6. Console Check

1. Open DevTools → **Console** tab
2. Set filter to **Errors** and **Warnings**
3. Refresh page
4. Perform all interactions

**Verify:**
- [ ] Zero errors on load
- [ ] Zero errors during interactions
- [ ] No console.log statements
- [ ] Warnings acceptable if browser-specific

---

## 7. Application Storage

1. Open DevTools → **Application** tab
2. Expand **Local Storage**
3. Select your domain

**Verify:**
- [ ] `todos` key exists after adding todo
- [ ] Value is valid JSON array
- [ ] Data structure: `[{id, text, done}, ...]`
- [ ] Data persists after refresh
- [ ] Empty array `[]` when all deleted

---

## 8. Paint Flashing Test

1. Open DevTools → **Rendering** tab
2. Enable **Paint flashing**
3. Interact with app

**Verify:**
- [ ] Only changed elements flash green
- [ ] No full-page repaints on interaction
- [ ] Efficient DOM updates

---

## Automated Test Script (Optional)

For CI/CD integration, install Lighthouse CI:

```bash
npm install -g @lhci/cli
lhci autorun
```

Create `lighthouserc.js`:

```javascript
module.exports = {
  ci: {
    collect: {
      staticDistDir: './',
    },
    assert: {
      assertions: {
        'categories:performance': ['error', {minScore: 0.95}],
        'categories:accessibility': ['error', {minScore: 1}],
        'categories:best-practices': ['error', {minScore: 1}],
        'categories:seo': ['error', {minScore: 1}],
      },
    },
  },
};
```

---

## Testing Checklist Summary

### Pre-Launch Checklist

**Performance**
- [ ] Lighthouse Performance ≥ 95
- [ ] Total size < 15KB
- [ ] No long tasks on load
- [ ] No layout shifts

**Accessibility**
- [ ] Lighthouse Accessibility = 100
- [ ] Full keyboard navigation
- [ ] Screen reader announcements work
- [ ] Color contrast passes
- [ ] Reduced motion respected

**Best Practices**
- [ ] Lighthouse Best Practices = 100
- [ ] Zero console errors
- [ ] HTTPS ready (no mixed content)

**SEO**
- [ ] Lighthouse SEO = 100
- [ ] Meta description present
- [ ] Title present
- [ ] Viewport configured

**Functionality**
- [ ] Add/delete/edit/toggle work
- [ ] Filters work correctly
- [ ] Undo works within 5s
- [ ] LocalStorage persists
- [ ] Empty states display correctly

**Responsive**
- [ ] Works at all breakpoints
- [ ] No horizontal scroll
- [ ] Touch targets ≥ 44px

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Lighthouse fails to run | Use incognito mode, disable extensions |
| Low performance score | Check for render-blocking resources |
| Accessibility issues | Check ARIA attributes in Elements panel |
| Layout shifts | Check for images without dimensions, dynamic content |
| Console errors | Check for typos, undefined variables |

---

## Version

- Guide Version: 1.0
- Last Updated: 2025
- App Version: 1.0.0

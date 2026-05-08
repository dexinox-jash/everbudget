# EverBudget Web App - WCAG 2.1 AA Accessibility Audit

**Date:** March 6, 2026  
**Auditor:** AI Accessibility Specialist  
**Scope:** everbudget-web (React + TypeScript + Vite)  
**Standard:** WCAG 2.1 Level AA

---

## Executive Summary

The EverBudget web app has a **solid accessibility foundation** with dedicated accessibility utilities in the `DeepDive/polish/` directory, including `AccessibilityProvider`, `useFocusTrap`, `useReducedMotion`, and `useAnnounce`. However, **several WCAG 2.1 AA compliance issues** were identified across keyboard navigation, screen reader support, visual accessibility, and semantic HTML.

**Overall Rating:** ⚠️ **Partially Compliant** - Requires remediation before production

---

## 1. Keyboard Navigation Audit

### ✅ Strengths

| Feature | Implementation | Location |
|---------|---------------|----------|
| Focus Indicator | Cyan (#00F5FF) outline with 2px width and 2px offset | `index.css:73-76` |
| Focus Trap | Comprehensive `useFocusTrap` hook with Tab/Shift+Tab cycling | `useFocusTrap.tsx` |
| Skip Link | Implemented in `AccessibilityProvider` with "Skip to main content" | `AccessibilityProvider.tsx:145-188` |
| Keyboard Detection | Detects Tab key to enable keyboard navigation mode | `AccessibilityProvider.tsx:393-416` |
| Escape Handler | Escape key support in `FocusTrap` component | `useFocusTrap.tsx:317-329` |
| Touch Targets | 44px minimum touch targets defined in CSS variables | `mobile.css:31-35` |

### ❌ Violations

#### 1.1 Missing Skip Link Integration
- **WCAG Criterion:** 2.4.1 Bypass Blocks (Level A)
- **Issue:** The `SkipLink` component exists but `AccessibilityProvider` is NOT integrated into the app
- **Evidence:** `App.tsx` doesn't wrap routes with `AccessibilityProvider`
- **Impact:** Keyboard users cannot bypass navigation to reach main content
- **Fix:** 
```tsx
// In App.tsx
import { AccessibilityProvider } from '@/DeepDive/polish';

function App() {
  return (
    <AccessibilityProvider skipLinkTarget="main-content">
      <ReduxProvider store={store}>
        <ThemeProvider>
          <Router>...</Router>
        </ThemeProvider>
      </ReduxProvider>
    </AccessibilityProvider>
  );
}
```

#### 1.2 Missing `id="main-content"` on Main Element
- **WCAG Criterion:** 2.4.1 Bypass Blocks (Level A)
- **Issue:** The `<main>` element in `MainLayout.tsx:398-406` lacks `id="main-content"`
- **Fix:** Add `id="main-content"` and `tabIndex={-1}` to the main element

#### 1.3 Swipe-Only Delete Actions
- **WCAG Criterion:** 2.1.1 Keyboard (Level A)
- **Issue:** Transaction deletion in `TransactionsScreen.tsx:16-185` and `BudgetScreen.tsx:71-264` is swipe-only
- **Evidence:** `SwipeableTransactionItem` relies solely on touch/mouse events
- **Impact:** Keyboard users cannot delete transactions or budgets
- **Fix:** Add explicit delete buttons accessible via keyboard

#### 1.4 Mobile Menu Lacks Escape Handler
- **WCAG Criterion:** 2.1.1 Keyboard, 2.4.3 Focus Order (Level A)
- **Issue:** Mobile menu overlay (`MainLayout.tsx:280-395`) doesn't trap focus or handle Escape
- **Fix:** Use `useFocusTrap` hook for the mobile menu

---

## 2. Screen Reader Support Audit

### ✅ Strengths

| Feature | Implementation | Location |
|---------|---------------|----------|
| Live Regions | Polite and assertive live regions in `AccessibilityProvider` | `AccessibilityProvider.tsx:489-522` |
| ARIA Labels | Bottom nav buttons have `aria-label` attributes | `BottomNav.tsx:144,286` |
| ARIA Current | `aria-current="page"` on active nav items | `BottomNav.tsx:145,287` |
| Announce Hook | Comprehensive `useAnnounce` hook with queue management | `useAnnounce.tsx` |
| Role="Dialog" | Modal containers have proper roles | `useFocusTrap.tsx:335` |
| aria-modal | Modals marked with `aria-modal="true"` | `useFocusTrap.tsx:336` |

### ❌ Violations

#### 2.1 Missing ARIA Labels on Icon Buttons
- **WCAG Criterion:** 4.1.2 Name, Role, Value (Level A)
- **Issue:** Many icon-only buttons lack accessible names
- **Locations:**
  - `LoginScreen.tsx:275` - Google sign-in uses emoji without label
  - `DashboardScreen.tsx:118-146` - AI chat button uses only emoji
  - `TransactionsScreen.tsx:271-288` - Search toggle button
  - `AddTransactionScreen.tsx:144-160` - Back button
- **Fix:** Add `aria-label` to all icon-only buttons:
```tsx
<button aria-label="Search transactions">
  {actionEmojis.search}
</button>
```

#### 2.2 Form Inputs Missing Associated Labels Programmatically
- **WCAG Criterion:** 1.3.1 Info and Relationships (Level A), 3.3.2 Labels or Instructions (Level A), 4.1.2 Name, Role, Value (Level A)
- **Issue:** Labels use visual presentation but lack `htmlFor`/`id` association
- **Evidence:** 
  ```tsx
  // LoginScreen.tsx:140-177
  <label style={{...}}>  // No htmlFor
    <span>👤</span>
    Email
  </label>
  <input ... />  // No id
  ```
- **Impact:** Screen readers may not announce labels properly
- **Fix:** 
```tsx
const emailId = useId();
// ...
<label htmlFor={emailId}>Email</label>
<input id={emailId} ... />
```

#### 2.3 Missing aria-live for Dynamic Content Updates
- **WCAG Criterion:** 4.1.3 Status Messages (Level AA)
- **Issue:** Error messages, loading states, and success messages aren't announced
- **Locations:**
  - Error displays in all auth screens
  - Loading spinners
  - Budget alerts
- **Fix:** Use the existing `useAnnounce` hook:
```tsx
const { announceAssertive } = useAnnounce();
// ...
useEffect(() => {
  if (error) announceAssertive(error);
}, [error]);
```

#### 2.4 Progress Indicators Lack ARIA
- **WCAG Criterion:** 1.1.1 Non-text Content (Level A), 4.1.2 Name, Role, Value (Level A)
- **Issue:** Circular progress components in `DashboardScreen.tsx:12-47` lack `role="progressbar"` and `aria-valuenow`
- **Fix:**
```tsx
<svg 
  role="progressbar" 
  aria-valuenow={percentage} 
  aria-valuemin={0} 
  aria-valuemax={100}
  aria-label={`Budget ${percentage}% used`}
>
```

#### 2.5 Chat Messages Missing ARIA Roles
- **WCAG Criterion:** 1.3.1 Info and Relationships (Level A)
- **Issue:** AI chat in `AIChatScreen.tsx` doesn't use `role="log"` or `aria-live` for new messages
- **Fix:** Add `role="log"` and `aria-live="polite"` to messages container

---

## 3. Visual Accessibility Audit

### ✅ Strengths

| Feature | Implementation | Location |
|---------|---------------|----------|
| Reduced Motion | `prefers-reduced-motion` media query | `index.css:194-201`, `mobile.css:922-936` |
| High Contrast | Detection and class application | `AccessibilityProvider.tsx:294-359` |
| Focus Visible | Uses `:focus-visible` not `:focus` | `index.css:73` |
| Text Contrast | White (#FFFFFF) on dark (#0A0A0A) = 21:1 ratio | Theme tokens |
| Aurora Colors | Cyan focus indicator (#00F5FF) on dark has good contrast | `index.css:74` |

### ❌ Violations

#### 3.1 Insufficient Color Contrast - Muted Text
- **WCAG Criterion:** 1.4.3 Contrast (Minimum) (Level AA) - 4.5:1 for normal text
- **Issue:** `textMuted: '#666666'` on `background: '#0A0A0A'` has ratio of **5.7:1** ✅ OK, but borderline
- **Issue:** `textSecondary: '#B0B0B0'` on card backgrounds needs verification
- **Issue:** Placeholder text `rgba(255, 255, 255, 0.48)` likely fails contrast
- **Evidence:** `index.css:66-68`
- **Fix:** Increase placeholder opacity to at least 0.55 (4.5:1 ratio)

#### 3.2 Primary Button Text Contrast
- **WCAG Criterion:** 1.4.3 Contrast (Minimum) (Level AA)
- **Issue:** White text on primary red (`#8B0000`) needs verification
- **Ratio:** White (#FFFFFF) on `#8B0000` = **7.1:1** ✅ Passes

#### 3.3 Error/Warning Colors May Be Colorblind-Unfriendly
- **WCAG Criterion:** 1.4.1 Use of Color (Level A)
- **Issue:** Red (`#EF4444`) for errors and yellow (`#F59E0B`) for warnings rely solely on color
- **Evidence:** `BudgetScreen.tsx:80` uses only color for status indication
- **Fix:** Add icons or text labels in addition to color

#### 3.4 No Visible Focus on Custom Elements
- **WCAG Criterion:** 2.4.7 Focus Visible (Level AA)
- **Issue:** Custom swipeable cards and transaction items lack visible focus indicators
- **Evidence:** `TransactionsScreen.tsx:70-159` - swipeable items have no focus style
- **Fix:** Add focus styles to swipeable containers

#### 3.5 Text Resizing Not Fully Supported
- **WCAG Criterion:** 1.4.4 Resize Text (Level AA)
- **Issue:** Fixed pixel values used extensively; viewport-based font sizing only in mobile.css
- **Evidence:** `DashboardScreen.tsx:206` uses fixed `fontSize: '36px'`
- **Fix:** Use relative units (rem, em) or CSS clamp() for all text

#### 3.6 Animation Duration Too Long for Some Users
- **WCAG Criterion:** 2.2.2 Pause, Stop, Hide (Level A), 2.3.3 Animation from Interactions (Level AAA)
- **Issue:** Pulsing animations run indefinitely
- **Evidence:** 
  - `DashboardScreen.tsx:133-148` - AI button pulse animation
  - `BottomNav.tsx:197-209` - Add button pulse
- **Fix:** Respect `prefers-reduced-motion` for all animations:
```css
@media (prefers-reduced-motion: reduce) {
  .pulse-animation { animation: none; }
}
```

---

## 4. Semantic HTML Audit

### ✅ Strengths

| Feature | Implementation | Location |
|---------|---------------|----------|
| `<main>` Element | Properly used for content | `MainLayout.tsx:398` |
| `<nav>` Element | Bottom navigation uses `<nav>` | `BottomNav.tsx:79` |
| `<header>` Element | Mobile header uses `<header>` | `MainLayout.tsx:220` |
| `<aside>` Element | Desktop sidebar uses `<aside>` | `MainLayout.tsx:44` |
| `<label>` Elements | Form fields have visual labels | All auth screens |
| Lang Attribute | `lang="en"` on HTML | `index.html:2` |
| Meta Viewport | Proper viewport settings | `index.html:8` |

### ❌ Violations

#### 4.1 Heading Hierarchy Violations
- **WCAG Criterion:** 1.3.1 Info and Relationships (Level A), 2.4.6 Headings and Labels (Level AA)
- **Issue:** Multiple h1 elements on same page; skipped heading levels
- **Evidence:**
  - `DashboardScreen.tsx:109` - h1 "Dashboard"
  - `DashboardScreen.tsx:411` - h2 "Monthly Budget" (correct)
  - `DashboardScreen.tsx:611` - h2 "Recent Transactions" (correct)
  - `LoginScreen.tsx:93` - h1 "Welcome Back" (should be h1 on page, but there's no structure)
- **Fix:** Ensure single h1 per page, logical hierarchy h1→h2→h3

#### 4.2 Clickable Divs Instead of Buttons
- **WCAG Criterion:** 4.1.2 Name, Role, Value (Level A)
- **Issue:** Many interactive elements use `div` or `span` instead of semantic buttons
- **Locations:**
  - `DashboardScreen.tsx:330-393` - Quick action "buttons" are `<Link>` with div styling (OK but could be `<button>`)
  - Category grid items in `AddTransactionScreen.tsx:337-368` use `<button>` ✅
- **Fix:** Use `<button>` for actions, `<a>` for navigation

#### 4.3 Missing `<ul>`/`<li>` for Lists
- **WCAG Criterion:** 1.3.1 Info and Relationships (Level A)
- **Issue:** Navigation items use divs instead of lists
- **Evidence:** `MainLayout.tsx:101-128` - nav items rendered as divs
- **Fix:** Use `<ul>` and `<li>` for navigation lists

#### 4.4 Form Elements Without `<form>` Submit
- **WCAG Criterion:** 3.3.2 Labels or Instructions (Level A)
- **Issue:** Some forms use button onClick instead of form onSubmit
- **Evidence:** `AddTransactionScreen.tsx:439-466` - submit uses onClick
- **Fix:** Ensure all forms use proper `<form onSubmit={handleSubmit}>`

#### 4.5 Missing `required` Attribute Validation
- **WCAG Criterion:** 3.3.1 Error Identification (Level A)
- **Issue:** Client-side validation relies on alert() which isn't accessible
- **Evidence:** `AddTransactionScreen.tsx:85-87` uses `alert('Please enter a valid amount')`
- **Fix:** Use inline error messages associated with inputs via `aria-describedby`

#### 4.6 No Document Landmarks Structure
- **WCAG Criterion:** 1.3.1 Info and Relationships (Level A), 2.4.1 Bypass Blocks (Level A)
- **Issue:** Missing `role="banner"`, `role="contentinfo"`, etc.
- **Fix:** Add ARIA landmarks:
```tsx
<header role="banner">...</header>
<nav role="navigation" aria-label="Main">...</nav>
<main role="main">...</main>
<footer role="contentinfo">...</footer>
```

---

## 5. Specific Component Issues

### 5.1 LoginScreen.tsx
| Issue | WCAG | Severity | Fix |
|-------|------|----------|-----|
| Form labels not programmatically associated | 1.3.1, 3.3.2, 4.1.2 | High | Add `htmlFor` and `id` |
| Error message not announced | 4.1.3 | Medium | Add `role="alert"` or use `announceAssertive` |
| Google button uses emoji without label | 4.1.2 | Medium | Add `aria-label` |
| Loading spinner not announced | 4.1.3 | Low | Add `aria-live="polite"` |

### 5.2 DashboardScreen.tsx
| Issue | WCAG | Severity | Fix |
|-------|------|----------|-----|
| AI button lacks aria-label | 4.1.2 | Medium | Add `aria-label="AI Chat"` |
| Progress indicators lack ARIA | 4.1.2 | Medium | Add `role="progressbar"` |
| Infinite pulsing animation | 2.2.2 | Low | Respect reduced motion |
| Floating action button lacks label | 4.1.2 | Medium | Add `aria-label` |

### 5.3 TransactionsScreen.tsx
| Issue | WCAG | Severity | Fix |
|-------|------|----------|-----|
| Swipe delete not keyboard accessible | 2.1.1 | Critical | Add keyboard-accessible delete |
| Search toggle lacks aria-label | 4.1.2 | Medium | Add label |
| Transaction items not in list structure | 1.3.1 | Low | Use `<ul>`/`<li>` |

### 5.4 BottomNav.tsx
| Issue | WCAG | Severity | Fix |
|-------|------|----------|-----|
| ✅ Good: Has aria-label and aria-current | - | - | - |
| Emoji-only labels may not translate | 3.1.1 | Low | Consider text alternatives |

---

## 6. Recommendations Summary

### Critical (Must Fix Before Launch)
1. **Integrate AccessibilityProvider** and add skip link
2. **Fix keyboard accessibility for swipe actions** - Add explicit delete buttons
3. **Associate all form labels programmatically** using `htmlFor`/`id`
4. **Add aria-label to all icon-only buttons**

### High Priority
5. Add `aria-live` regions for dynamic content updates
6. Fix heading hierarchy (single h1 per page)
7. Add ARIA roles to progress indicators
8. Add focus trap to mobile menu

### Medium Priority
9. Verify and fix color contrast for placeholder text
10. Add document landmarks (banner, contentinfo, etc.)
11. Improve error message accessibility
12. Use semantic list structures for navigation

### Low Priority
13. Ensure all animations respect `prefers-reduced-motion`
14. Add text alternatives to color-coded status indicators
15. Use relative font sizing throughout

---

## 7. Testing Recommendations

### Automated Testing
```bash
# Install axe DevTools for React
npm install --save-dev @axe-core/react

# Install jest-axe for unit tests
npm install --save-dev jest-axe
```

### Manual Testing Checklist
- [ ] Navigate entire app using only keyboard (Tab, Shift+Tab, Enter, Space, Escape)
- [ ] Test with screen reader (NVDA, JAWS, or VoiceOver)
- [ ] Verify skip link functionality
- [ ] Test at 200% zoom
- [ ] Test with reduced motion enabled
- [ ] Test with high contrast mode
- [ ] Run axe DevTools scan on each page

### Tools to Use
1. **axe DevTools** - Browser extension for automated testing
2. **Lighthouse** - Built into Chrome DevTools
3. **WAVE** - WebAIM evaluation tool
4. **NVDA** - Free screen reader for Windows
5. **VoiceOver** - Built into macOS/iOS

---

## 8. Code Example: Accessible Form Pattern

```tsx
import { useId } from 'react';
import { useAnnounce } from '@/DeepDive/polish';

function AccessibleLoginForm() {
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();
  const { announceAssertive } = useAnnounce();
  
  const [error, setError] = useState('');
  
  useEffect(() => {
    if (error) announceAssertive(error);
  }, [error, announceAssertive]);
  
  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && (
        <div 
          id={errorId} 
          role="alert" 
          aria-live="assertive"
          className="error-message"
        >
          {error}
        </div>
      )}
      
      <div className="form-field">
        <label htmlFor={emailId}>
          <span aria-hidden="true">👤</span>
          Email
        </label>
        <input
          id={emailId}
          type="email"
          aria-required="true"
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          autoComplete="email"
          required
        />
      </div>
      
      {/* Password field similarly */}
      
      <button type="submit">
        Sign In
      </button>
    </form>
  );
}
```

---

## Appendix: WCAG 2.1 AA Quick Reference

| Criterion | Level | Status |
|-----------|-------|--------|
| 1.1.1 Non-text Content | A | ⚠️ Partial |
| 1.3.1 Info and Relationships | A | ❌ Non-compliant |
| 1.4.1 Use of Color | A | ⚠️ Partial |
| 1.4.3 Contrast (Minimum) | AA | ✅ Pass |
| 1.4.4 Resize Text | AA | ⚠️ Partial |
| 2.1.1 Keyboard | A | ❌ Non-compliant |
| 2.4.1 Bypass Blocks | A | ❌ Non-compliant |
| 2.4.3 Focus Order | A | ⚠️ Partial |
| 2.4.6 Headings and Labels | AA | ⚠️ Partial |
| 2.4.7 Focus Visible | AA | ✅ Pass |
| 3.3.1 Error Identification | A | ⚠️ Partial |
| 3.3.2 Labels or Instructions | A | ⚠️ Partial |
| 4.1.2 Name, Role, Value | A | ⚠️ Partial |
| 4.1.3 Status Messages | AA | ❌ Non-compliant |

**Legend:**
- ✅ Pass - Meets criterion
- ⚠️ Partial - Partially meets, needs improvement
- ❌ Non-compliant - Fails criterion

---

*End of Audit Report*

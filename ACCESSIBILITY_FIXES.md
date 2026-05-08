# EverBudget Accessibility Fixes - Implementation Guide

This document provides specific code fixes for the WCAG 2.1 AA violations identified in the accessibility audit.

---

## Fix 1: Integrate AccessibilityProvider

**File:** `src/App.tsx`

```tsx
import { AccessibilityProvider } from '@/DeepDive/polish';

function App() {
  return (
    <AccessibilityProvider skipLinkTarget="main-content">
      <ReduxProvider store={store}>
        <ThemeProvider>
          <Router>
            <AuthInitializer>
              <AppRoutes />
            </AuthInitializer>
          </Router>
        </ThemeProvider>
      </ReduxProvider>
    </AccessibilityProvider>
  );
}
```

---

## Fix 2: Add Main Content ID and TabIndex

**File:** `src/components/navigation/MainLayout.tsx`

```tsx
// Around line 398
<main 
  id="main-content" 
  tabIndex={-1}
  style={{
    flex: 1,
    overflow: 'auto',
    paddingTop: isDesktop ? 0 : '64px',
    paddingBottom: isDesktop ? 0 : '90px',
    marginLeft: isDesktop ? '280px' : 0,
  }}
>
  <Outlet />
</main>
```

---

## Fix 3: Accessible Form Labels Pattern

**File:** `src/screens/auth/LoginScreen.tsx` (apply to all auth screens)

```tsx
import { useId } from 'react';
import { useAnnounce } from '@/DeepDive/polish';

export default function LoginScreen() {
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();
  const { announceAssertive } = useAnnounce();
  
  // Announce errors to screen readers
  useEffect(() => {
    if (error) {
      announceAssertive(error);
    }
  }, [error, announceAssertive]);
  
  // ... rest of component
  
  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Error with ARIA */}
      {error && (
        <div 
          id={errorId}
          role="alert"
          aria-live="assertive"
          // ... existing styles
        >
          <span aria-hidden="true">⚠️</span>
          <span>{error}</span>
        </div>
      )}
      
      {/* Email Field */}
      <div style={{ marginBottom: '20px' }}>
        <label 
          htmlFor={emailId}
          style={{ /* existing styles */ }}
        >
          <span aria-hidden="true">👤</span>
          Email
        </label>
        <input
          id={emailId}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          aria-required="true"
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          autoComplete="email"
          // ... existing styles
        />
      </div>
      
      {/* Password Field - similar pattern */}
      <div style={{ marginBottom: '16px' }}>
        <label htmlFor={passwordId}>
          <span aria-hidden="true">🔒</span>
          Password
        </label>
        <input
          id={passwordId}
          type="password"
          aria-required="true"
          aria-invalid={!!error}
          autoComplete="current-password"
          // ...
        />
      </div>
    </form>
  );
}
```

---

## Fix 4: Accessible Icon Buttons

**File:** `src/screens/DashboardScreen.tsx`

```tsx
{/* AI Chat Button */}
<Link
  to="/chat"
  aria-label="Chat with AI Assistant"
  style={{ /* existing styles */ }}
>
  <span aria-hidden="true">{aiEmojis.robot}</span>
</Link>

{/* Floating Action Button */}
<Link
  to="/chat"
  aria-label="Open AI Chat"
  style={{ /* existing styles */ }}
>
  <span aria-hidden="true">{aiEmojis.robot}</span>
</Link>
```

**File:** `src/screens/TransactionsScreen.tsx`

```tsx
<button
  onClick={() => setShowSearch(!showSearch)}
  aria-label={showSearch ? "Close search" : "Search transactions"}
  aria-expanded={showSearch}
  style={{ /* existing styles */ }}
>
  <span aria-hidden="true">{actionEmojis.search}</span>
</button>

<Link
  to="/add"
  aria-label="Add new transaction"
  style={{ /* existing styles */ }}
>
  <span aria-hidden="true">{actionEmojis.add}</span>
</Link>
```

---

## Fix 5: Keyboard-Accessible Delete Actions

**File:** `src/screens/TransactionsScreen.tsx`

Replace the swipe-only delete with a keyboard-accessible pattern:

```tsx
const SwipeableTransactionItem = ({ transaction, onDelete }: SwipeableTransactionItemProps) => {
  const [showActions, setShowActions] = useState(false);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  
  // Handle keyboard activation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      setShowActions(true);
      // Focus the delete button after it appears
      setTimeout(() => deleteButtonRef.current?.focus(), 0);
    }
    if (e.key === 'Escape') {
      setShowActions(false);
    }
  };
  
  return (
    <div style={{ position: 'relative', marginBottom: '10px' }}>
      {/* Delete Background - visible when showActions is true */}
      {showActions && (
        <button
          ref={deleteButtonRef}
          onClick={() => onDelete(transaction.id)}
          aria-label={`Delete transaction ${transaction.description || 'Uncategorized'}`}
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: '80px',
            background: '#EF4444',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            cursor: 'pointer',
            zIndex: 0,
          }}
        >
          <span aria-hidden="true" style={{ fontSize: '24px', color: '#FFFFFF' }}>
            {actionEmojis.delete}
          </span>
        </button>
      )}
      
      {/* Transaction Item */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="button"
        aria-label={`Transaction: ${transaction.description || 'Uncategorized'}, ${formatCurrency(transaction.amount)}. Press Delete to remove.`}
        style={{
          // ... existing styles
          outline: 'none',
        }}
        // Add focus-visible styling
        onFocus={(e) => {
          e.currentTarget.style.boxShadow = '0 0 0 2px #00F5FF';
        }}
        onBlur={(e) => {
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        {/* ... existing content */}
      </div>
    </div>
  );
};
```

---

## Fix 6: Accessible Progress Indicators

**File:** `src/screens/DashboardScreen.tsx` (CircularProgress component)

```tsx
const CircularProgress = ({ 
  percentage, 
  size = 120, 
  strokeWidth = 10, 
  color,
  label // Add label prop
}: { 
  percentage: number; 
  size?: number; 
  strokeWidth?: number;
  color: string;
  label?: string;
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (Math.min(percentage, 100) / 100) * circumference;
  
  const progressId = useId();

  return (
    <svg 
      width={size} 
      height={size} 
      style={{ transform: 'rotate(-90deg)' }}
      role="progressbar"
      aria-valuenow={Math.round(percentage)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || `Progress: ${Math.round(percentage)}%`}
      aria-labelledby={progressId}
    >
      {/* Background track */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="#2A2A2A"
        strokeWidth={strokeWidth}
        fill="none"
      />
      {/* Progress indicator */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color}
        strokeWidth={strokeWidth}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 0.5s ease' }}
      />
    </svg>
  );
};

// Usage with label
<CircularProgress 
  percentage={budgetProgress} 
  size={100} 
  strokeWidth={8}
  color={budgetProgress > 100 ? '#EF4444' : budgetProgress > 80 ? '#F59E0B' : '#8B0000'}
  label="Monthly budget usage"
/>
```

---

## Fix 7: Mobile Menu Focus Trap

**File:** `src/components/navigation/MainLayout.tsx`

```tsx
import { useFocusTrap } from '@/DeepDive/polish';

export default function MainLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  
  // Use focus trap when menu is open
  useFocusTrap({
    isOpen: isMobileMenuOpen,
    containerRef: mobileMenuRef,
    returnFocusTo: menuButtonRef.current,
    onEscape: () => setIsMobileMenuOpen(false),
  });
  
  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isMobileMenuOpen]);
  
  return (
    <div>
      {/* Menu Button */}
      <button
        ref={menuButtonRef}
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
        aria-expanded={isMobileMenuOpen}
        aria-controls="mobile-menu"
      >
        {isMobileMenuOpen ? '✕' : '☰'}
      </button>
      
      {/* Mobile Menu with focus trap */}
      {isMobileMenuOpen && (
        <div 
          ref={mobileMenuRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          {/* Menu content */}
        </div>
      )}
    </div>
  );
}
```

---

## Fix 8: Respect Reduced Motion

**File:** Create `src/styles/accessibility.css`

```css
/* ==========================================================================
   Accessibility - Reduced Motion
   ========================================================================== */

@media (prefers-reduced-motion: reduce) {
  /* Disable all animations */
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  
  /* Disable infinite animations */
  .pulse-animation,
  .infinite-animation,
  [style*="animation: aiButtonPulse"],
  [style*="animation: aiFloat"],
  [style*="animation: aiPulse"] {
    animation: none !important;
  }
  
  /* Keep essential transitions for focus states */
  :focus-visible {
    transition-duration: 0.15s !important;
  }
}

/* ==========================================================================
   High Contrast Mode Support
   ========================================================================== */

@media (prefers-contrast: high) {
  .glass,
  .glass-strong,
  .glass-subtle {
    border-width: 2px;
    background: transparent;
  }
  
  input, select, textarea {
    border-width: 2px;
  }
}

/* ==========================================================================
   Focus Visible Styles
   ========================================================================== */

/* Custom focus indicator for all interactive elements */
:focus-visible {
  outline: 2px solid #00F5FF;
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(0, 245, 255, 0.2);
}

/* Remove focus outline for mouse users */
:focus:not(:focus-visible) {
  outline: none;
  box-shadow: none;
}

/* Ensure focus is visible on custom elements */
[role="button"]:focus-visible,
[role="link"]:focus-visible,
[tabindex]:focus-visible {
  outline: 2px solid #00F5FF;
  outline-offset: 2px;
}

/* ==========================================================================
   Screen Reader Only Content
   ========================================================================== */

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

/* Show on focus (for skip links) */
.sr-only:focus {
  position: fixed;
  width: auto;
  height: auto;
  padding: 12px 24px;
  margin: 0;
  overflow: visible;
  clip: auto;
  white-space: normal;
  z-index: 9999;
  background: #00F5FF;
  color: #020202;
  font-weight: 600;
  border-radius: 0 0 12px 12px;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
}
```

---

## Fix 9: Improved Placeholder Contrast

**File:** `src/index.css`

```css
/* Update placeholder styling for better contrast */
::placeholder {
  color: rgba(255, 255, 255, 0.6); /* Increased from 0.48 for 4.5:1 ratio */
  opacity: 1; /* Firefox requires this */
}

/* Ensure placeholder contrast in all browsers */
::-webkit-input-placeholder {
  color: rgba(255, 255, 255, 0.6);
}

::-moz-placeholder {
  color: rgba(255, 255, 255, 0.6);
  opacity: 1;
}

:-ms-input-placeholder {
  color: rgba(255, 255, 255, 0.6);
}
```

---

## Fix 10: Semantic Navigation List

**File:** `src/components/navigation/MainLayout.tsx`

```tsx
{/* Desktop Navigation */}
<nav 
  aria-label="Main navigation"
  style={{ padding: '16px', flex: 1, overflow: 'auto' }}
>
  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
    {navItems.map(item => {
      const isActive = location.pathname === item.path || 
        (item.path !== '/' && location.pathname.startsWith(item.path));
      
      return (
        <li key={item.path} style={{ marginBottom: '4px' }}>
          <Link
            to={item.path}
            aria-current={isActive ? 'page' : undefined}
            style={{ /* existing styles */ }}
          >
            <span aria-hidden="true" style={{ fontSize: '22px' }}>
              {item.emoji}
            </span>
            {item.label}
          </Link>
        </li>
      );
    })}
  </ul>
</nav>
```

---

## Fix 11: Accessible AI Chat

**File:** `src/screens/AIChatScreen.tsx`

```tsx
{/* Messages Area with live region */}
<div 
  role="log"
  aria-live="polite"
  aria-label="Chat messages"
  aria-atomic="false"
  style={{
    flex: 1,
    overflow: 'auto',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  }}
>
  {messages.map((message, index) => (
    <div
      key={message.id}
      role="article"
      aria-label={`${message.role === 'user' ? 'Your message' : 'AI response'} ${index + 1} of ${messages.length}`}
      // ... rest of styling
    >
      {/* Message content */}
    </div>
  ))}
  
  {/* Typing indicator */}
  {isTyping && (
    <div 
      role="status"
      aria-live="polite"
      aria-label="AI is typing"
    >
      {/* typing indicator content */}
    </div>
  )}
</div>

{/* Input area */}
<div role="search">
  <input
    ref={inputRef}
    type="text"
    value={inputMessage}
    onChange={(e) => setInputMessage(e.target.value)}
    onKeyPress={handleKeyPress}
    placeholder="Ask about your finances..."
    aria-label="Message"
    aria-describedby="send-hint"
  />
  <button
    onClick={() => handleSendMessage(inputMessage)}
    disabled={!inputMessage.trim() || isTyping}
    aria-label="Send message"
  >
    <span aria-hidden="true">▶️</span>
  </button>
  <span id="send-hint" className="sr-only">
    Press Enter to send
  </span>
</div>
```

---

## Fix 12: Document Landmarks

**File:** `src/components/navigation/MainLayout.tsx`

```tsx
return (
  <div className="safe-area-full" style={{...}}>
    {/* Desktop Sidebar */}
    {isDesktop && (
      <aside 
        role="complementary"
        aria-label="Sidebar navigation"
        style={{...}}
      >
        {/* Logo - banner role already implied by header-like content */}
        <div role="banner" style={{...}}>
          {/* Logo content */}
        </div>
        
        {/* Navigation */}
        <nav aria-label="Main">
          {/* Nav items */}
        </nav>
      </aside>
    )}
    
    {/* Mobile Header */}
    {!isDesktop && (
      <header 
        role="banner"
        className="safe-area-top"
        style={{...}}
      >
        {/* Header content */}
      </header>
    )}
    
    {/* Main Content */}
    <main 
      id="main-content"
      tabIndex={-1}
      role="main"
      style={{...}}
    >
      <Outlet />
    </main>
    
    {/* Bottom Navigation */}
    {!isDesktop && (
      <nav 
        aria-label="Mobile bottom"
        style={{...}}
      >
        {/* Bottom nav content */}
      </nav>
    )}
  </div>
);
```

---

## Quick Checklist for Developers

Before submitting PRs, verify:

- [ ] All interactive elements are keyboard accessible
- [ ] All form inputs have associated labels (`htmlFor` + `id`)
- [ ] All icon-only buttons have `aria-label`
- [ ] Error messages use `role="alert"` or `aria-live="assertive"`
- [ ] Dynamic content updates are announced via live regions
- [ ] Focus indicators are visible (cyan #00F5FF)
- [ ] Page has single h1 element
- [ ] Skip link works and targets correct element
- [ ] Animations respect `prefers-reduced-motion`
- [ ] Color contrast meets 4.5:1 ratio

---

## Testing Commands

```bash
# Install accessibility testing dependencies
npm install --save-dev @axe-core/react jest-axe

# Run linting for accessibility
npx eslint --ext .tsx,.ts src/ --rule 'jsx-a11y/alt-text: error'

# Build and test
npm run build
npm run preview
```

---

*These fixes address all Critical and High priority issues from the accessibility audit.*

# Polish & Performance Components

## EverBudget Premium Fintech PWA

This directory contains performance optimization and accessibility components for the EverBudget application.

---

## 📁 Components

### 1. SkeletonScreen

Loading placeholders that match final layout exactly with shimmer animations.

```tsx
import { SkeletonScreen, SkeletonFadeTransition } from './polish';

// Basic usage
<SkeletonScreen variant="hero" />

// Multiple items with stagger
<SkeletonScreen variant="transaction" count={5} />

// With cross-fade to content
<SkeletonFadeTransition
  loading={isLoading}
  skeleton={<SkeletonScreen variant="list" />}
  minDuration={500}
>
  <TransactionList transactions={data} />
</SkeletonFadeTransition>
```

**Variants:** `hero`, `stat`, `list`, `chart`, `text`, `circle`, `card`, `transaction`

**Props:**
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| variant | `SkeletonVariant` | required | Skeleton type |
| count | `number` | 1 | Number of skeletons |
| animate | `boolean` | true | Enable shimmer |
| asCard | `boolean` | false | Wrap in glass card |
| staggerDelay | `number` | 0.05 | Animation stagger |

---

### 2. VirtualizedTransactionList

High-performance list rendering for large transaction datasets.

```tsx
import { VirtualizedTransactionList } from './polish';

<VirtualizedTransactionList
  transactions={transactions}
  rowHeight={80}
  overscan={5}
  onEndReached={loadMore}
  onTransactionClick={handleClick}
  onSwipeLeft={handleDelete}
  onSwipeRight={handleCategorize}
  height={500}
/>
```

**Props:**
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| transactions | `Transaction[]` | required | Data to display |
| rowHeight | `number` | 80 | Fixed row height |
| dynamicHeight | `boolean` | false | Enable variable heights |
| overscan | `number` | 5 | Extra rows to render |
| onEndReached | `() => void` | - | Load more callback |
| endReachedThreshold | `number` | 100 | px from bottom trigger |

**Performance Features:**
- 60fps scroll with GPU acceleration
- Only renders visible items
- Overscan prevents blank areas
- No layout thrashing

---

### 3. OptimizedImage

Receipt image handling with blurhash and progressive loading.

```tsx
import { OptimizedImage, OptimizedImageGrid } from './polish';

// Basic usage with blurhash
<OptimizedImage
  src="/receipts/grocery.jpg"
  alt="Grocery receipt"
  blurhash="LEHV6nWB2yk8pyo0adR*.7kCMdnj"
  width={400}
  height={300}
  lazy
/>

// WebP with fallback
<OptimizedImage
  src="/receipts/photo.jpg"
  webpSrc="/receipts/photo.webp"
  alt="Receipt photo"
  lazy
/>

// Image grid
<OptimizedImageGrid
  images={receiptImages}
  columns={3}
  gap={12}
/>
```

**Props:**
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| src | `string` | required | Image URL |
| alt | `string` | required | Accessibility text |
| blurhash | `string` | - | Blurhash placeholder |
| lazy | `boolean` | true | Lazy loading |
| webpSrc | `string` | - | WebP version |
| enableZoom | `boolean` | false | Click to zoom |

---

### 4. AccessibilityProvider

Centralized accessibility context with reduced motion, focus management, and screen reader support.

```tsx
import { AccessibilityProvider, useAccessibility } from './polish';

// Wrap app
<AccessibilityProvider
  enableMotionOverride={true}
  skipLinkTarget="main-content"
>
  <App />
</AccessibilityProvider>

// Use in components
function MyComponent() {
  const { 
    prefersReducedMotion, 
    announcePolite,
    setFocus,
    isKeyboardNavigation 
  } = useAccessibility();
  
  return <div>...</div>;
}
```

**Features:**
- Automatic reduced motion detection
- High contrast mode support
- Skip link for keyboard users
- Focus indicator
- Screen reader announcements
- Keyboard navigation detection

---

## 🔧 Hooks

### useReducedMotion

Detects user's preference for reduced motion.

```tsx
import { useReducedMotion } from './polish';

function AnimatedComponent() {
  const prefersReducedMotion = useReducedMotion();
  
  return (
    <motion.div
      animate={prefersReducedMotion ? {} : { scale: 1.1 }}
    />
  );
}
```

**Options:**
```tsx
const { 
  prefersReducedMotion, 
  setOverride, 
  resetOverride,
  isOverridden 
} = useReducedMotionWithOverride({ 
  enableOverride: true 
});
```

---

### useFocusTrap

Traps focus within modals for accessibility.

```tsx
import { useFocusTrap } from './polish';

function Modal({ isOpen, onClose }) {
  const { containerRef, isActive } = useFocusTrap({
    isOpen,
    autoFocus: true,
    onEscape: onClose,
  });
  
  return (
    <div ref={containerRef} role="dialog" aria-modal="true">
      {/* Modal content */}
    </div>
  );
}
```

---

### useAnnounce

Screen reader announcements with priority levels.

```tsx
import { useAnnounce, announceSuccess, announceError } from './polish';

function Form() {
  const { announcePolite, announceAssertive } = useAnnounce();
  
  const handleSubmit = async () => {
    announcePolite('Submitting form...');
    
    try {
      await submit();
      announceSuccess('saved', 'transaction');
    } catch (err) {
      announceError('Failed to save transaction');
    }
  };
}
```

**Predefined helpers:**
- `announceLoading(itemName)`
- `announceSuccess(action, itemName?)`
- `announceError(error, action?)`
- `announceNavigation(pageName)`
- `announceValidation(errors[])`
- `announceSearchResults(query, count)`

---

## ♿ Accessibility Compliance

### WCAG 2.1 AA Requirements

| Requirement | Implementation |
|-------------|----------------|
| Color contrast 4.5:1 | All text meets ratio |
| Focus visible | 2px cyan outline (#00F5FF) |
| Touch targets | 44px minimum (iOS) |
| Reduced motion | Respects prefers-reduced-motion |
| Screen readers | All icons have aria-labels |
| Keyboard nav | Logical tab order |

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Tab | Navigate forward |
| Shift+Tab | Navigate backward |
| Enter/Space | Activate button |
| Escape | Close modal |

---

## 🚀 Performance Optimization

### Virtualization
- Only render visible items
- 60fps scroll performance
- Overscan prevents blank flash
- GPU-accelerated transforms

### Image Loading
- WebP with automatic fallback
- Lazy loading with Intersection Observer
- Blurhash placeholder
- Progressive enhancement

### Animation
- CSS transforms only (no layout)
- will-change hints
- Reduced motion support
- 60fps target

---

## 📊 Quality Gates

- [x] No inline styles (all Tailwind classes)
- [x] Glass cards have consistent border-radius (24px)
- [x] Text uses fluid sizing (clamp)
- [x] Animations run at 60fps
- [x] All buttons have :active states
- [x] All touch targets >44px
- [x] Keyboard navigation works
- [x] Reduced motion support

---

## 📦 Dependencies

```json
{
  "react-window": "^1.8.10",
  "framer-motion": "^11.0.0",
  "blurhash": "^2.0.5" // optional
}
```

---

## 🔗 Related Files

- `../design-system/tokens.ts` - Design tokens
- `../design-system/globals.css` - Global styles
- `../layout/BentoGrid.tsx` - Grid layout
- `../transactions/DropletCard.tsx` - Transaction card

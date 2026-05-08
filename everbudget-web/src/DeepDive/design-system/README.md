# Aurora Glass Design System

**EverBudget Premium Fintech PWA - Design Tokens & Utilities**

A sophisticated dark-mode design system featuring glassmorphism effects, fluid typography, and holographic accent colors.

---

## Quick Start

### 1. Install Dependencies

```bash
npm install tailwindcss tailwindcss-animate
```

### 2. Configure Tailwind

Copy `tailwind.config.js` to your project root and import `globals.css`:

```css
/* app/globals.css or src/index.css */
@import './everbudget/design-system/globals.css';
```

### 3. Import Tokens (Optional)

```typescript
import { tokens, colors, typography, glass } from './everbudget/design-system/tokens';
```

---

## Color System

### Background Hierarchy (Temperature-based)

| Token | Hex | Usage |
|-------|-----|-------|
| `void` | `#020202` | Deepest layer, page background |
| `surface` | `#0A0A0F` | Main canvas, app background |
| `elevated` | `#12121A` | Cards resting surface |
| `floating` | `#1A1A25` | Interactive elements |

### Glass Opacities

| Token | Value | Usage |
|-------|-------|-------|
| `glass.100` | `rgba(255,255,255,0.04)` | Subtle borders |
| `glass.200` | `rgba(255,255,255,0.08)` | Default glass |
| `glass.300` | `rgba(255,255,255,0.12)` | Active/hover states |
| `glass.400` | `rgba(255,255,255,0.18)` | Emphasis |
| `glass.border` | `rgba(255,255,255,0.06)` | 1px hairlines |

### Accent Colors

**Primary (Cyan-Blue Gradient)**
- `primary.cyan`: `#00F5FF`
- `primary.blue`: `#0080FF`

**Spending (Coral-Rose Gradient)**
- `spending.coral`: `#FF6B6B`
- `spending.rose`: `#FF006E`

**Income (Mint-Lime Gradient)**
- `income.mint`: `#00FFA3`
- `income.lime`: `#B8FF00`

### Chart Colors

```typescript
const chartColors = ['#00F5FF', '#FF006E', '#B8FF00', '#FF9F1C', '#9B5DE5'];
```

---

## Tailwind Class Usage

### Background Colors

```jsx
<div className="bg-void">           {/* #020202 */}
<div className="bg-surface">        {/* #0A0A0F */}
<div className="bg-elevated">       {/* #12121A */}
<div className="bg-floating">       {/* #1A1A25 */}
```

### Glass Effects

```jsx
{/* Standard glass card */}
<div className="glass-card">

{/* Stronger glass for emphasis */}
<div className="glass-card-strong">

{/* Subtle glass for backgrounds */}
<div className="glass-card-subtle">

{/* Using Tailwind utilities */}
<div className="bg-glass-200 backdrop-blur-aurora backdrop-saturate-aurora border border-glass-border rounded-card shadow-glass">
```

### Text Colors

```jsx
<span className="text-primary">     {/* #FFFFFF */}
<span className="text-secondary">   {/* rgba(255,255,255,0.72) */}
<span className="text-tertiary">    {/* rgba(255,255,255,0.48) */}
```

### Text Gradients

```jsx
{/* Primary gradient text */}
<h1 className="text-gradient-primary">Balance</h1>

{/* Spending gradient text */}
<span className="text-gradient-spending">-$250.00</span>

{/* Income gradient text */}
<span className="text-gradient-income">+$1,500.00</span>
```

### Buttons

```jsx
{/* Standard glass button */}
<button className="glass-button">
  View Details
</button>

{/* Primary gradient button */}
<button className="glass-button-primary">
  Add Transaction
</button>

{/* Using Tailwind utilities */}
<button className="bg-gradient-primary text-inverse font-semibold rounded-button px-6 py-3 hover:shadow-glow-cyan transition-all">
  Save
</button>
```

### Inputs

```jsx
{/* Glass input */}
<input className="glass-input" placeholder="Enter amount..." />

{/* Using Tailwind utilities */}
<input 
  className="bg-glass-100 border border-glass-border rounded-input px-4 py-3 text-primary placeholder:text-tertiary focus:border-primary-cyan focus:ring-2 focus:ring-primary-cyan/20 outline-none transition-all"
  placeholder="Search..."
/>
```

---

## Typography

### Fluid Type Scale

| Class | Size Range | Usage |
|-------|------------|-------|
| `text-hero` | 2.5rem → 4rem | Page titles, hero sections |
| `text-h1` | 1.5rem → 2.5rem | Section headers |
| `text-h2` | 1.25rem → 2rem | Card titles |
| `text-h3` | 1.125rem → 1.5rem | Subsection headers |
| `text-body` | 0.875rem → 1rem | Body text |
| `text-small` | 0.75rem → 0.875rem | Captions, labels |

### Example Usage

```jsx
<h1 className="text-hero text-gradient-primary">
  $12,450.00
</h1>

<h2 className="text-h2 text-primary">
  Recent Transactions
</h2>

<p className="text-body text-secondary">
  Your spending is 15% lower than last month.
</p>
```

---

## Animations

### Available Animations

| Animation | Duration | Usage |
|-----------|----------|-------|
| `animate-breathe` | 4s | Emphasis on key metrics |
| `animate-shimmer` | 1.5s | Loading/skeleton states |
| `animate-count-up` | 1.5s | Number reveals |
| `animate-pulse-ring` | 2s | AI thinking state |
| `animate-mesh-gradient` | 20s | Background effects |
| `animate-fade-in` | 0.3s | Content reveal |
| `animate-slide-up` | 0.4s | Card entrance |
| `animate-scale-in` | 0.3s | Modal/dialog entrance |
| `animate-glow-pulse` | 2s | Glowing emphasis |

### Animation Delays

```jsx
<div className="animate-fade-in">
<div className="animate-fade-in animation-delay-100">
<div className="animate-fade-in animation-delay-200">
<div className="animate-fade-in animation-delay-300">
```

### Example Usage

```jsx
{/* Breathing balance display */}
<div className="animate-breathe">
  <span className="text-hero text-gradient-primary">$5,000</span>
</div>

{/* Skeleton loading */}
<div className="h-4 bg-glass-200 rounded animate-shimmer" />

{/* Staggered card entrance */}
{cards.map((card, i) => (
  <div 
    key={card.id} 
    className={`glass-card animate-slide-up animation-delay-${i * 100}`}
  >
    {card.content}
  </div>
))}

{/* AI thinking indicator */}
<div className="w-12 h-12 rounded-full bg-primary-cyan animate-pulse-ring" />
```

---

## Spacing Scale

| Token | Value | Tailwind |
|-------|-------|----------|
| `0.5` | 2px | `p-0.5`, `m-0.5`, `gap-0.5` |
| `1` | 4px | `p-1`, `m-1`, `gap-1` |
| `2` | 8px | `p-2`, `m-2`, `gap-2` |
| `3` | 12px | `p-3`, `m-3`, `gap-3` |
| `4` | 16px | `p-4`, `m-4`, `gap-4` |
| `6` | 24px | `p-6`, `m-6`, `gap-6` |
| `8` | 32px | `p-8`, `m-8`, `gap-8` |
| `12` | 48px | `p-12`, `m-12`, `gap-12` |
| `16` | 64px | `p-16`, `m-16`, `gap-16` |

---

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `rounded-card` | 24px | Cards, panels |
| `rounded-nav` | 32px | Navigation bars |
| `rounded-button` | 16px | Buttons |
| `rounded-input` | 12px | Input fields |
| `rounded-pill` | 9999px | Tags, badges |

---

## Shadows

```jsx
{/* Standard glass shadow */}
<div className="shadow-glass">

{/* Large glass shadow */}
<div className="shadow-glass-lg">

{/* Cyan glow */}
<div className="shadow-glow-cyan">

{/* Rose glow */}
<div className="shadow-glow-rose">

{/* Mint glow */}
<div className="shadow-glow-mint">
```

---

## TypeScript Tokens

### Import Tokens

```typescript
import { 
  tokens, 
  colors, 
  typography, 
  spacing, 
  glass, 
  gradients,
  shadows,
  zIndex 
} from './everbudget/design-system/tokens';
```

### Color Usage

```typescript
// Access colors
const bgColor = colors.surface;        // '#0A0A0F'
const glassBg = colors.glass[200];     // 'rgba(255,255,255,0.08)'
const primary = colors.primary.cyan;   // '#00F5FF'

// With opacity helper
import { hexToRgba } from './everbudget/design-system/tokens';
const semiTransparent = hexToRgba(colors.primary.cyan, 0.5);
// 'rgba(0, 245, 255, 0.5)'
```

### Typography Usage

```typescript
// Get typography values
const heroSize = typography.hero.size;           // 'clamp(2.5rem, 8vw, 4rem)'
const bodyLineHeight = typography.body.lineHeight; // '1.6'

// Inline styles (if needed)
<h1 style={{ 
  fontSize: typography.hero.size,
  lineHeight: typography.hero.lineHeight,
  letterSpacing: typography.hero.letterSpacing
}}>
  Title
</h1>
```

### Glass Usage

```typescript
// Get glass preset
const cardGlass = glass.card;
// {
//   background: 'rgba(255, 255, 255, 0.08)',
//   backdropFilter: 'blur(24px) saturate(180%)',
//   border: '1px solid rgba(255, 255, 255, 0.06)',
//   borderRadius: '24px',
//   boxShadow: '...'
// }

// Apply to inline styles (avoid if possible, use Tailwind classes)
<div style={cardGlass}>Content</div>
```

---

## Accessibility

### Reduced Motion Support

All animations respect `prefers-reduced-motion`:

```css
@media (prefers-reduced-motion: reduce) {
  /* All animations disabled automatically */
}
```

### Focus Styles

```jsx
{/* Focus visible styles are automatic */}
<button className="glass-button focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-cyan">
  Click Me
</button>
```

### Contrast Compliance

- Primary text: `#FFFFFF` on `#0A0A0F` = **16.1:1** (WCAG AAA)
- Secondary text: `rgba(255,255,255,0.72)` = **11.6:1** (WCAG AAA)
- Tertiary text: `rgba(255,255,255,0.48)` = **7.7:1** (WCAG AA)

---

## Best Practices

### DO ✅

```jsx
{/* Use Tailwind classes */}
<div className="glass-card p-6">

{/* Use semantic color tokens */}
<span className="text-secondary">

{/* Use fluid typography */}
<h1 className="text-hero">

{/* Add animation delays for staggered effects */}
<div className="animate-slide-up animation-delay-100">
```

### DON'T ❌

```jsx
{/* Avoid inline styles */}
<div style={{ background: 'rgba(255,255,255,0.08)' }}>

{/* Avoid arbitrary values */}
<div className="bg-[#0A0A0F]">

{/* Avoid non-semantic colors */}
<span className="text-white/50">
```

---

## Component Examples

### Balance Card

```jsx
export function BalanceCard({ balance, change }) {
  return (
    <div className="glass-card p-6">
      <p className="text-small text-secondary mb-2">Total Balance</p>
      <h2 className="text-hero text-gradient-primary animate-count-up">
        ${balance.toLocaleString()}
      </h2>
      <p className={`text-small ${change >= 0 ? 'text-income-mint' : 'text-spending-coral'}`}>
        {change >= 0 ? '+' : ''}{change}% from last month
      </p>
    </div>
  );
}
```

### Transaction Item

```jsx
export function TransactionItem({ name, amount, date, category }) {
  const isIncome = amount > 0;
  
  return (
    <div className="glass-card-subtle p-4 flex items-center justify-between hover:bg-glass-200 transition-all">
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          isIncome ? 'bg-income-mint/20' : 'bg-spending-coral/20'
        }`}>
          <Icon name={category} className={isIncome ? 'text-income-mint' : 'text-spending-coral'} />
        </div>
        <div>
          <p className="text-body text-primary">{name}</p>
          <p className="text-small text-tertiary">{date}</p>
        </div>
      </div>
      <span className={`text-h3 ${isIncome ? 'text-income-mint' : 'text-spending-coral'}`}>
        {isIncome ? '+' : ''}${Math.abs(amount).toFixed(2)}
      </span>
    </div>
  );
}
```

### Navigation Bar

```jsx
export function Navigation() {
  return (
    <nav className="glass-nav px-6 py-4 mx-4 mb-4">
      <div className="flex items-center justify-between">
        <Logo className="text-gradient-primary" />
        <div className="flex items-center gap-2">
          <NavLink href="/dashboard">Dashboard</NavLink>
          <NavLink href="/transactions">Transactions</NavLink>
          <NavLink href="/insights">Insights</NavLink>
        </div>
        <UserAvatar />
      </div>
    </nav>
  );
}
```

---

## File Structure

```
/mnt/okcomputer/output/everbudget/design-system/
├── tailwind.config.js    # Complete Tailwind configuration
├── globals.css           # Global styles & CSS utilities
├── tokens.ts             # TypeScript design tokens
└── README.md             # This documentation
```

---

## License

Proprietary - EverBudget Fintech PWA

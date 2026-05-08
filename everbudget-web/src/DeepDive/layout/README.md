# EverBudget Layout System

Premium layout and navigation components for the EverBudget fintech PWA.

## Components

### OrbitalNav

Floating bottom navigation dock with glass pill styling.

```tsx
import { OrbitalNav } from './layout';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  
  return (
    <OrbitalNav
      activeTab={activeTab}
      onTabChange={setActiveTab}
      hapticFeedback={true}
    />
  );
}
```

**Props:**
- `activeTab: NavItemId` - Currently active tab
- `onTabChange: (tab: NavItemId) => void` - Tab change handler
- `items?: NavItem[]` - Custom navigation items
- `hapticFeedback?: boolean` - Enable haptic feedback
- `bottomOffset?: number` - Position from bottom (default: 64)

### BentoGrid

Responsive dashboard grid with drag-to-reorder support.

```tsx
import { BentoGrid, BentoCard, BentoHero, BentoStat } from './layout';

function Dashboard() {
  return (
    <BentoGrid draggable persistLayout>
      <BentoHero id="hero" title="Total Balance">
        $12,450.00
      </BentoHero>
      <BentoStat id="income" title="Income" type="stat">
        +$3,200
      </BentoStat>
      <BentoStat id="expenses" title="Expenses" type="stat">
        -$1,850
      </BentoStat>
      <BentoCard id="chart" type="chart" title="Spending">
        {/* Chart content */}
      </BentoCard>
    </BentoGrid>
  );
}
```

**Card Types:**
- `hero` - Full-width hero card (spans all columns)
- `stat` - Single stat card (1x1)
- `chart` - Chart card (2x1 on desktop)
- `list` - List card (1x2, taller)
- `goal` - Goal progress card (1x1)

### PageTransition

Framer Motion powered page transitions.

```tsx
import { PageTransition, PageTransitionProvider } from './layout';

function App() {
  return (
    <PageTransitionProvider>
      <PageTransition pageKey={currentRoute} type="slide">
        <Router />
      </PageTransition>
    </PageTransitionProvider>
  );
}
```

**Transition Types:**
- `slide` - Directional slide (forward/backward/up/down)
- `fade` - Simple fade
- `scale` - Scale in/out
- `morph` - Morphing transition

### SafeArea

Mobile safe area handling for notches and home indicators.

```tsx
import { SafeAreaProvider, SafeAreaView, useSafeArea } from './layout';

function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top', 'bottom']}>
        <Content />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
```

### useResponsive

Responsive breakpoint hooks.

```tsx
import { useBreakpoint, useIsMobile, useIsTablet, useIsDesktop } from './layout';

function Component() {
  const { breakpoint, isAtLeast } = useBreakpoint();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const isDesktop = useIsDesktop();
  
  return (
    <div>
      {isMobile && <MobileView />}
      {isTablet && <TabletView />}
      {isDesktop && <DesktopView />}
    </div>
  );
}
```

**Breakpoints:**
- `base: 0` - Mobile (iPhone SE+)
- `sm: 640` - Large phones
- `md: 768` - Tablets
- `lg: 1024` - Small laptops
- `xl: 1440` - Desktops

### Layout

Main layout component combining all features.

```tsx
import { Layout } from './layout';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  
  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      showNav={true}
      enableTransitions={true}
      hideNavOnScroll={false}
      pageKey={currentRoute}
    >
      <Dashboard />
    </Layout>
  );
}
```

## Dependencies

```bash
npm install framer-motion
```

## File Structure

```
layout/
├── index.ts           # Main exports
├── useResponsive.ts   # Breakpoint hooks
├── SafeArea.tsx       # Safe area provider
├── PageTransition.tsx # Framer Motion transitions
├── OrbitalNav.tsx     # Floating bottom nav
├── BentoGrid.tsx      # Responsive grid
├── Layout.tsx         # Main layout component
└── README.md          # Documentation
```

## Design System Integration

Import design tokens from the design system:

```tsx
import { colors, glass, spacing, shadows } from '../design-system/tokens';
import '../design-system/globals.css';
```

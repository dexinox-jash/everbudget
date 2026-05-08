# Everbudget - Agent Development Guide

## Project Overview

Everbudget is a full-stack budget tracking application with AI-powered receipt scanning.

**Stack:**
- Frontend: React 18 + TypeScript + Vite + Redux Toolkit + Framer Motion
- Backend: Node.js + Express + PostgreSQL + Redis
- DevOps: Docker + Docker Compose + Nginx

## Quick Commands

```bash
# Start development
docker-compose up

# Install dependencies
make install

# Run tests
make test

# Database migrations
docker-compose exec server npx prisma migrate dev
```

## Architecture

### Frontend Architecture (Feature-Based)

```
src/
├── components/
│   ├── common/          # Reusable UI components
│   └── layout/          # Layout components
├── features/            # Feature modules
│   ├── auth/           # Authentication
│   ├── dashboard/      # Dashboard & transactions
│   ├── scanner/        # Receipt scanning
│   ├── budget/         # Budget management
│   ├── analytics/      # Analytics & reports
│   ├── goals/          # Savings goals
│   └── settings/       # Settings & profile
├── store/              # Redux store
│   └── slices/         # State slices
└── types/              # TypeScript types
```

### State Management

- **Redux Toolkit**: Global state (auth, transactions, budget, UI)
- **React Query**: Server state and caching
- **Local Storage**: Theme preference, auth tokens

### Animation Patterns

Use Framer Motion for all animations:

```tsx
// Page transitions
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -20 }}
>

// Card hover effects
<motion.div
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
>

// Staggered list animations
<motion.div
  initial={{ opacity: 0, x: -20 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ delay: index * 0.1 }}
>
```

### Component Guidelines

1. **Use TypeScript** for all components
2. **Export from index.ts** in each folder
3. **Use path aliases** (`@/components`, `@/store`, etc.)
4. **Add Framer Motion** for interactive elements
5. **Support dark mode** using Tailwind classes

### Adding New Features

1. Create folder in `src/features/`
2. Add page component
3. Add to route in `App.tsx`
4. Add store slice if needed
5. Export from `features/index.ts`

### API Integration

Use Redux Toolkit async thunks:

```typescript
export const fetchData = createAsyncThunk(
  'feature/fetchData',
  async (params, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/endpoint');
      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);
```

### Docker Development

- **Hot reloading** is enabled for both client and server
- **Database** persists in Docker volume
- **Redis** used for caching and sessions

### Common Issues

1. **Node modules issues**: Delete `node_modules` and run `make install`
2. **Database connection**: Ensure PostgreSQL container is running
3. **Port conflicts**: Check if ports 5173, 3001, 5432 are available

### Code Style

- **ESLint** configured for React + TypeScript
- **Prettier** for formatting
- **Strict TypeScript** enabled

### Testing

```bash
# Run all tests
make test

# Run specific test
cd client && npm test -- ComponentName
```

### Environment Setup

Required environment variables:
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret for JWT signing
- `REDIS_URL`: Redis connection string
- `VITE_API_URL`: API URL for frontend

### Security

- JWT authentication
- Rate limiting enabled
- Helmet.js for headers
- CORS configured
- SQL injection protection via Prisma

### Performance

- Code splitting with dynamic imports
- Image optimization
- Redis caching
- Database indexing
- React.memo for expensive components

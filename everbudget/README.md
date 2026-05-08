# Everbudget 🎯

**AI-Powered Budget Tracking Application**

A modern, production-ready web application for personal finance management with AI receipt scanning, predictive analytics, and smart budgeting.

![Docker](https://img.shields.io/badge/Docker-Ready-blue?logo=docker)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript)
![Redux](https://img.shields.io/badge/Redux-Toolkit-764ABC?logo=redux)
![Framer Motion](https://img.shields.io/badge/Framer%20Motion-Animations-0055FF)

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (for local development)
- Make (optional, for using Makefile commands)

### Using Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/everbudget.git
cd everbudget

# Start all services
docker-compose up

# Or run in detached mode
docker-compose up -d
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Database**: localhost:5432

### Using Make Commands

```bash
make install    # Install dependencies
make dev        # Start development
make build      # Build production images
make test       # Run tests
make lint       # Run linter
make clean      # Clean up containers
```

---

## 🏗 Architecture

```
everbudget/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── features/      # Feature-based modules
│   │   ├── store/         # Redux Toolkit store
│   │   ├── hooks/         # Custom React hooks
│   │   └── styles/        # Global styles & Tailwind
│   ├── Dockerfile
│   └── nginx.conf
├── server/                # Node.js Backend
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   └── utils/         # Utilities
│   └── Dockerfile
├── docker-compose.yml     # Orchestration
└── nginx/                 # Reverse proxy config
```

---

## ✨ Features

### 🤖 AI Receipt Scanner
- Drag & drop receipt upload
- Real-time OCR processing with Tesseract.js
- Automatic merchant detection
- Smart categorization with confidence scores

### 📊 Smart Analytics
- Spending velocity tracking
- Predictive budget forecasting
- AI-powered insights and recommendations
- Category health monitoring

### 🎯 Budget Management
- Monthly budget planning
- Overspending alerts
- Visual progress indicators
- Category-wise tracking

### 💰 Goal Tracking
- Smart savings goals
- AI micro-savings suggestions
- Progress visualization
- Deadline tracking

### 🎨 Modern UI/UX
- **Framer Motion** animations throughout
- Dark/Light mode support
- Responsive design
- Glassmorphism effects

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI Framework |
| TypeScript | Type Safety |
| Vite | Build Tool |
| Redux Toolkit | State Management |
| React Router | Navigation |
| Framer Motion | Animations |
| Tailwind CSS | Styling |
| React Query | Server State |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime |
| Express | Web Framework |
| PostgreSQL | Database |
| Redis | Caching |
| Prisma | ORM |
| JWT | Authentication |

### DevOps
| Technology | Purpose |
|------------|---------|
| Docker | Containerization |
| Docker Compose | Orchestration |
| Nginx | Reverse Proxy |

---

## 📁 Project Structure

### Feature-Based Architecture

```
src/
├── components/          # Shared components
│   ├── common/         # Buttons, Cards, Charts
│   └── layout/         # Layout wrappers
├── features/           # Feature modules
│   ├── auth/          # Login, Register
│   ├── dashboard/     # Home, Transactions
│   ├── scanner/       # Receipt scanning
│   ├── budget/        # Budget management
│   ├── analytics/     # Reports & insights
│   ├── goals/         # Savings goals
│   └── settings/      # User preferences
├── store/             # Redux store
│   └── slices/        # State slices
├── hooks/             # Custom hooks
├── utils/             # Utilities
└── types/             # TypeScript types
```

---

## 🎭 Animations with Framer Motion

All major interactions are animated:

- **Page Transitions**: Fade and slide animations
- **Cards**: Hover scale and shadow effects
- **Buttons**: Tap and hover feedback
- **Charts**: Progressive drawing animations
- **Loading**: Spinners and skeleton screens
- **Lists**: Staggered entrance animations

---

## 🔧 Development

### Environment Variables

Create `.env` files:

**client/.env**
```env
VITE_API_URL=http://localhost:3001/api
```

**server/.env**
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/everbudget
JWT_SECRET=your-secret-key
REDIS_URL=redis://localhost:6379
```

### Running Tests

```bash
# Client tests
cd client && npm test

# Server tests
cd server && npm test
```

### Database Migrations

```bash
docker-compose exec server npx prisma migrate dev
```

---

## 🚀 Production Deployment

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Deploy
docker-compose -f docker-compose.prod.yml up -d
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

MIT License - see [LICENSE](LICENSE) for details.

---

<p align="center">
  Built with ❤️ using React, Docker & Framer Motion
</p>

# 🤖 EverBudget AI - Web

A web-based AI-powered budget tracking and spending analysis application.

## Features

### 🤖 AI-Powered Insights
- **Smart Spending Analysis** - Detects unusual spending patterns automatically
- **Budget Alerts** - Warns when spending exceeds typical patterns
- **Saving Opportunities** - Identifies areas where you can save money
- **Spending Predictions** - Predicts next month's spending based on trends
- **Personalized Recommendations** - Tailored financial advice based on your data

### 💸 Budget Tracking
- 🗄️ **Local Storage Database** - All data stored locally in your browser
- 🎨 **Dark Romance Theme** - Deep red (#8B0000) on pure black (#0A0A0A)
- 📊 **Transaction Management** - Add, view, search, and delete transactions
- 🎯 **Budget Management** - Set budgets with alerts and progress tracking
- 📈 **Dashboard** - View balance, income, expenses, and AI insights
- 📱 **Responsive Design** - Works on desktop and mobile

### 📊 Spending Analysis
- **Category Breakdown** - Visual breakdown of spending by category
- **Monthly Trends** - Track spending patterns over time
- **Top Spending Categories** - Identify your biggest expense areas
- **Savings Rate Tracking** - Monitor your savings progress
- **Weekend vs Weekday Analysis** - Understand spending patterns by day

## Screens

1. **Dashboard** - Overview with AI insights preview, balance cards, recent transactions
2. **Transactions** - Full transaction list with search functionality
3. **AI Insights** - Complete AI analysis with predictions and recommendations
4. **Budgets** - Budget creation, tracking, and alerts
5. **Add Transaction** - Quick transaction entry

## Tech Stack

- React 19 + TypeScript
- Redux Toolkit for state management
- React Router for navigation
- Vite for build tooling
- Lucide React for icons

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Data Storage

This web version uses browser's localStorage for data persistence. All your data stays on your device - no cloud or server involved.

## AI Features Explained

### Automatic Insights Generation
The AI analyzes your transactions to detect:
- **Unusual Spending** - Flags categories where spending is significantly higher/lower than average
- **Micro-Expenses** - Identifies small frequent purchases that add up
- **Weekend Spikes** - Detects if weekend spending is unusually high
- **Category Dominance** - Alerts when one category exceeds 40% of spending
- **Monthly Trends** - Compares current month to previous months

### Predictions
- Predicts next month's spending using linear regression on historical data
- Calculates savings rate and provides feedback
- Estimates based on current spending patterns

### Recommendations
Personalized suggestions based on:
- Your savings rate (aims for 10%+)
- Emergency fund status (suggests 3-6 months expenses)
- Subscription tracking reminders
- Top spending category alerts

## Differences from Mobile Version

| Feature | Mobile (v2.0) | Web AI Version |
|---------|---------------|----------------|
| Database | SQLite | localStorage |
| Platform | iOS/Android | Web Browser |
| Camera/Receipt | ✅ Available | ❌ Not available |
| AI Analysis | ❌ Basic | ✅ Advanced |
| Spending Prediction | ❌ No | ✅ Yes |
| Smart Insights | ❌ No | ✅ Yes |
| Trend Analysis | Basic | Advanced |

## Privacy

All data is stored locally in your browser. No data is sent to any server or cloud service.

## License

Private - EverBudget Project

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.get('/api', (req, res) => {
  res.json({ message: 'Everbudget API is running!' });
});

// Auth routes
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  // Mock authentication
  res.json({
    success: true,
    data: {
      user: {
        id: '1',
        email,
        displayName: 'Alex Morgan',
        preferences: {
          currency: 'USD',
          language: 'en',
          theme: 'system',
          notificationsEnabled: true,
          weeklyReportEnabled: true,
          budgetAlertsEnabled: true,
        },
        subscription: 'pro',
      },
      token: 'mock-jwt-token',
    },
  });
});

app.post('/api/auth/register', (req, res) => {
  const { email, password, displayName } = req.body;
  res.json({
    success: true,
    data: {
      user: {
        id: '1',
        email,
        displayName,
        preferences: {
          currency: 'USD',
          language: 'en',
          theme: 'system',
          notificationsEnabled: true,
          weeklyReportEnabled: true,
          budgetAlertsEnabled: true,
        },
        subscription: 'free',
      },
      token: 'mock-jwt-token',
    },
  });
});

// Transactions routes
app.get('/api/transactions', (req, res) => {
  res.json({
    success: true,
    data: [
      { id: '1', merchant: 'Sushi Samba', amount: -84.50, category: 'dining', date: '2024-01-15' },
      { id: '2', merchant: 'Whole Foods', amount: -126.20, category: 'groceries', date: '2024-01-14' },
      { id: '3', merchant: 'Upwork Inc.', amount: 450.00, category: 'income', date: '2024-01-14' },
    ],
  });
});

// Budget routes
app.get('/api/budgets', (req, res) => {
  res.json({
    success: true,
    data: [
      {
        id: '1',
        name: 'Monthly Budget',
        period: 'monthly',
        totalLimit: 2500,
        spent: 1687.50,
        isActive: true,
        categories: [],
      },
    ],
  });
});

// Goals routes
app.get('/api/goals', (req, res) => {
  res.json({
    success: true,
    data: [
      { id: '1', name: 'Summer Vacation', targetAmount: 2000, currentAmount: 1500, status: 'active' },
      { id: '2', name: 'Emergency Fund', targetAmount: 10000, currentAmount: 4000, status: 'active' },
    ],
  });
});

// Analytics routes
app.get('/api/analytics', (req, res) => {
  res.json({
    success: true,
    data: {
      totalSpent: 3420.50,
      totalIncome: 5000,
      netSavings: 1579.50,
      averageDailySpend: 114,
    },
  });
});

// Insights routes
app.get('/api/insights', (req, res) => {
  res.json({
    success: true,
    data: [
      { id: '1', type: 'spending_anomaly', title: 'Dining Spending High', severity: 'info' },
    ],
  });
});

// OCR Scan route
app.post('/api/scan', (req, res) => {
  // Mock OCR response
  setTimeout(() => {
    res.json({
      success: true,
      data: {
        text: 'STARBUCKS\n1x Coffee $4.50\nTotal: $4.50',
        confidence: 0.94,
        structuredData: {
          merchantName: 'Starbucks',
          total: 4.50,
          items: [{ name: 'Coffee', quantity: 1, unitPrice: 4.50, totalPrice: 4.50 }],
          date: new Date().toISOString(),
        },
        processingTime: 1500,
      },
    });
  }, 1000);
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
});

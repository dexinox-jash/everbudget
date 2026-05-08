/**
 * 🤖 AI Insights Service
 * Provides spending analysis, patterns, and recommendations
 */

import type { 
  Transaction, 
  SpendingInsight, 
  AISummary,
  CategoryBreakdown 
} from '@/types';

class AIInsightsService {
  /**
   * Generate spending insights based on transaction history
   */
  generateInsights(
    transactions: Transaction[],
    categoryBreakdown: CategoryBreakdown[]
  ): SpendingInsight[] {
    const insights: SpendingInsight[] = [];
    const now = Date.now();

    // 1. Detect unusual spending patterns
    const unusualSpending = this.detectUnusualSpending(transactions);
    if (unusualSpending.length > 0) {
      unusualSpending.forEach(item => {
        insights.push({
          id: `insight_unusual_${now}_${Math.random()}`,
          type: 'spending_pattern',
          title: 'Unusual Spending Detected',
          message: `Your spending in ${item.categoryName} is ${item.percentageChange > 0 ? 'up' : 'down'} ${Math.abs(item.percentageChange).toFixed(0)}% compared to your average.`,
          value: item.amount,
          category: item.categoryName,
          severity: item.percentageChange > 50 ? 'high' : 'medium',
          createdAt: now,
        });
      });
    }

    // 2. Top spending category alert
    if (categoryBreakdown.length > 0) {
      const topCategory = categoryBreakdown[0];
      if (topCategory.percentage > 40) {
        insights.push({
          id: `insight_top_${now}`,
          type: 'budget_alert',
          title: 'Category Dominance',
          message: `${topCategory.categoryName} represents ${topCategory.percentage}% of your total spending. Consider setting a specific budget for this category.`,
          value: topCategory.amount,
          category: topCategory.categoryName,
          severity: 'medium',
          createdAt: now,
        });
      }
    }

    // 3. Saving opportunities
    const savingTips = this.generateSavingOpportunities(transactions);
    insights.push(...savingTips);

    // 4. Trend analysis
    const trends = this.analyzeTrends(transactions);
    if (trends.length > 0) {
      insights.push(...trends);
    }

    return insights.sort((a, b) => {
      const severityOrder = { high: 3, medium: 2, low: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  }

  /**
   * Detect unusual spending compared to historical average
   */
  private detectUnusualSpending(transactions: Transaction[]): Array<{
    categoryName: string;
    amount: number;
    percentageChange: number;
  }> {
    const categorySpending = new Map<string, { current: number; history: number[] }>();
    const now = Date.now();
    const oneMonthAgo = now - 30 * 24 * 60 * 60 * 1000;

    // Calculate current month and historical spending
    transactions.forEach(t => {
      if (t.type !== 'expense') return;
      const catName = t.categoryName || 'Uncategorized';
      
      if (!categorySpending.has(catName)) {
        categorySpending.set(catName, { current: 0, history: [] });
      }
      
      const data = categorySpending.get(catName)!;
      if (t.date >= oneMonthAgo) {
        data.current += t.amount;
      }
      data.history.push(t.amount);
    });

    const unusual: Array<{ categoryName: string; amount: number; percentageChange: number }> = [];

    categorySpending.forEach((data, categoryName) => {
      if (data.history.length < 3) return;
      
      const avg = data.history.reduce((a, b) => a + b, 0) / data.history.length;
      const percentageChange = ((data.current - avg) / avg) * 100;
      
      if (Math.abs(percentageChange) > 30) {
        unusual.push({ categoryName, amount: data.current, percentageChange });
      }
    });

    return unusual;
  }

  /**
   * Generate saving opportunities
   */
  private generateSavingOpportunities(
    transactions: Transaction[]
  ): SpendingInsight[] {
    const insights: SpendingInsight[] = [];
    const now = Date.now();

    // Find frequent small transactions
    const smallTransactions = transactions.filter(t => 
      t.type === 'expense' && t.amount < 10
    );

    if (smallTransactions.length > 10) {
      const totalSmall = smallTransactions.reduce((sum, t) => sum + t.amount, 0);
      insights.push({
        id: `insight_small_${now}`,
        type: 'saving_opportunity',
        title: 'Micro-Expenses Adding Up',
        message: `You've made ${smallTransactions.length} small purchases under $10, totaling $${totalSmall.toFixed(2)}. These small expenses can add up quickly!`,
        value: totalSmall,
        severity: 'low',
        createdAt: now,
      });
    }

    // Detect weekend spending spikes
    const weekendSpending = transactions.filter(t => {
      if (t.type !== 'expense') return false;
      const day = new Date(t.date).getDay();
      return day === 0 || day === 6;
    });

    const weekdaySpending = transactions.filter(t => {
      if (t.type !== 'expense') return false;
      const day = new Date(t.date).getDay();
      return day >= 1 && day <= 5;
    });

    const weekendTotal = weekendSpending.reduce((sum, t) => sum + t.amount, 0);
    const weekdayTotal = weekdaySpending.reduce((sum, t) => sum + t.amount, 0);
    const avgWeekend = weekendTotal / (weekendSpending.length || 1);
    const avgWeekday = weekdayTotal / (weekdaySpending.length || 1);

    if (avgWeekend > avgWeekday * 1.5) {
      insights.push({
        id: `insight_weekend_${now}`,
        type: 'saving_opportunity',
        title: 'Weekend Spending Spike',
        message: 'Your weekend spending is significantly higher than weekdays. Consider planning budget-friendly weekend activities.',
        severity: 'medium',
        createdAt: now,
      });
    }

    return insights;
  }

  /**
   * Analyze spending trends
   */
  private analyzeTrends(transactions: Transaction[]): SpendingInsight[] {
    const insights: SpendingInsight[] = [];
    const now = Date.now();

    // Get last 3 months comparison
    const monthlyTotals = this.getMonthlyTotals(transactions);
    
    if (monthlyTotals.length >= 2) {
      const current = monthlyTotals[monthlyTotals.length - 1];
      const previous = monthlyTotals[monthlyTotals.length - 2];
      
      const change = ((current.expense - previous.expense) / previous.expense) * 100;
      
      if (change > 20) {
        insights.push({
          id: `insight_trend_up_${now}`,
          type: 'trend',
          title: 'Spending Increase Alert',
          message: `Your spending increased by ${change.toFixed(1)}% compared to last month. Review your budget to stay on track.`,
          value: change,
          severity: 'high',
          createdAt: now,
        });
      } else if (change < -10) {
        insights.push({
          id: `insight_trend_down_${now}`,
          type: 'trend',
          title: 'Great Savings Progress!',
          message: `Your spending decreased by ${Math.abs(change).toFixed(1)}% compared to last month. Keep it up!`,
          value: change,
          severity: 'low',
          createdAt: now,
        });
      }
    }

    return insights;
  }

  /**
   * Get monthly totals for trend analysis
   */
  private getMonthlyTotals(transactions: Transaction[]): Array<{ month: string; income: number; expense: number }> {
    const monthly = new Map<string, { income: number; expense: number }>();

    transactions.forEach(t => {
      const date = new Date(t.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthly.has(key)) {
        monthly.set(key, { income: 0, expense: 0 });
      }
      
      const data = monthly.get(key)!;
      if (t.type === 'income') {
        data.income += t.amount;
      } else {
        data.expense += t.amount;
      }
    });

    return Array.from(monthly.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, data]) => ({ month, ...data }));
  }

  /**
   * Generate comprehensive AI summary
   */
  generateAISummary(
    transactions: Transaction[],
    categoryBreakdown: CategoryBreakdown[],
    balance: { income: number; expense: number; balance: number }
  ): AISummary {
    const unusualTransactions = this.findUnusualTransactions(transactions);
    const recommendations = this.generateRecommendations(transactions, balance);

    return {
      totalIncome: balance.income,
      totalExpense: balance.expense,
      netSavings: balance.balance,
      topSpendingCategories: categoryBreakdown.slice(0, 3),
      unusualTransactions,
      recommendations,
    };
  }

  /**
   * Find unusual transactions
   */
  private findUnusualTransactions(transactions: Transaction[]): Transaction[] {
    if (transactions.length < 5) return [];

    const amounts = transactions.filter(t => t.type === 'expense').map(t => t.amount);
    const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const stdDev = Math.sqrt(
      amounts.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / amounts.length
    );

    return transactions.filter(t => 
      t.type === 'expense' && t.amount > avg + 2 * stdDev
    ).slice(0, 5);
  }

  /**
   * Generate personalized recommendations
   */
  private generateRecommendations(
    transactions: Transaction[],
    balance: { income: number; expense: number; balance: number }
  ): string[] {
    const recommendations: string[] = [];

    // Savings rate recommendation
    const savingsRate = balance.income > 0 ? (balance.balance / balance.income) * 100 : 0;
    if (savingsRate < 10) {
      recommendations.push('💡 Try to save at least 10% of your income. Consider reviewing non-essential expenses.');
    } else if (savingsRate > 30) {
      recommendations.push('🌟 Excellent savings rate! You\'re saving more than 30% of your income.');
    }

    // Subscription check
    const recurringSimilar = this.findRecurringPatterns(transactions);
    if (recurringSimilar.length > 0) {
      recommendations.push('📱 Review your subscriptions regularly. Small monthly fees can add up to significant annual costs.');
    }

    // Emergency fund recommendation
    if (balance.balance < balance.expense * 3) {
      recommendations.push('🛡️ Consider building an emergency fund covering 3-6 months of expenses.');
    }

    return recommendations;
  }

  /**
   * Find recurring transaction patterns
   */
  private findRecurringPatterns(transactions: Transaction[]): Transaction[] {
    const similarAmounts = new Map<number, Transaction[]>();
    
    transactions.filter(t => t.type === 'expense').forEach(t => {
      const roundedAmount = Math.round(t.amount);
      if (!similarAmounts.has(roundedAmount)) {
        similarAmounts.set(roundedAmount, []);
      }
      similarAmounts.get(roundedAmount)!.push(t);
    });

    return Array.from(similarAmounts.values())
      .filter(group => group.length >= 2)
      .flat()
      .slice(0, 10);
  }

  /**
   * Predict next month's spending
   */
  predictSpending(transactions: Transaction[]): number {
    if (transactions.length === 0) return 0;

    const monthlyTotals = this.getMonthlyTotals(transactions);
    if (monthlyTotals.length < 2) {
      return transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    }

    // Simple linear regression for prediction
    const n = monthlyTotals.length;
    const sumX = monthlyTotals.reduce((sum, _, i) => sum + i, 0);
    const sumY = monthlyTotals.reduce((sum, m) => sum + m.expense, 0);
    const sumXY = monthlyTotals.reduce((sum, m, i) => sum + i * m.expense, 0);
    const sumXX = monthlyTotals.reduce((sum, _, i) => sum + i * i, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    return Math.max(0, slope * n + intercept);
  }
}

export const aiInsightsService = new AIInsightsService();

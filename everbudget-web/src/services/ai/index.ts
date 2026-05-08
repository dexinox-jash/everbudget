/**
 * 🤖 AI Insights Service
 * Provides comprehensive spending analysis, budget insights, and personalized recommendations
 */

import type { 
  Transaction, 
  AIInsight,
  Budget,
  CategoryBreakdown,
  InsightSeverity,
  SpendingPattern,
  BudgetHealth,
  RecurringTransaction,
} from '@/types';

// Date helpers
const getMonthStart = (date: Date): number => {
  const d = new Date(date);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

const getDaysInMonth = (date: Date): number => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};

const getDaysRemaining = (date: Date): number => {
  const lastDay = getDaysInMonth(date);
  return Math.max(0, lastDay - date.getDate());
};

class AIInsightsService {
  /**
   * Generate comprehensive AI insights from transactions and budgets
   */
  generateInsights(
    transactions: Transaction[],
    budgets: Budget[],
    allTransactions: Transaction[] = transactions
  ): AIInsight[] {
    const insights: AIInsight[] = [];
    const now = Date.now();
    const currentDate = new Date();

    // 1. Spending Pattern Analysis
    const spendingPatterns = this.analyzeSpendingPatterns(allTransactions);
    insights.push(...this.generateSpendingInsights(spendingPatterns, now));

    // 2. Budget Insights
    const budgetHealth = this.analyzeBudgetHealth(budgets, currentDate);
    insights.push(...this.generateBudgetInsights(budgetHealth, now));

    // 3. Anomaly Detection
    const anomalies = this.detectAnomalies(transactions, allTransactions);
    insights.push(...this.generateAnomalyInsights(anomalies, now));

    // 4. Savings Opportunities
    const savingsOpps = this.identifySavingsOpportunities(transactions);
    insights.push(...this.generateSavingsInsights(savingsOpps, now));

    // 5. Trend Analysis
    const trends = this.analyzeTrends(allTransactions);
    insights.push(...this.generateTrendInsights(trends, now));

    // Sort by severity (critical first, then warning, then info)
    const severityOrder: Record<InsightSeverity, number> = { critical: 3, warning: 2, info: 1 };
    return insights.sort((a, b) => severityOrder[b.severity] - severityOrder[a.severity]);
  }

  /**
   * Generate AI summary with top categories and recommendations
   */
  generateAISummary(
    transactions: Transaction[],
    categoryBreakdown: CategoryBreakdown[],
    balance: { income: number; expense: number; balance: number },
    budgets: Budget[] = []
  ): {
    totalIncome: number;
    totalExpense: number;
    netSavings: number;
    topSpendingCategories: CategoryBreakdown[];
    recommendations: string[];
    savingsRate: number;
    projectedMonthlySpend: number;
  } {
    const savingsRate = balance.income > 0 ? (balance.balance / balance.income) * 100 : 0;
    const projectedMonthlySpend = this.predictSpending(transactions);

    const recommendations = this.generateRecommendations(
      transactions, 
      balance, 
      budgets, 
      savingsRate,
      categoryBreakdown
    );

    return {
      totalIncome: balance.income,
      totalExpense: balance.expense,
      netSavings: balance.balance,
      topSpendingCategories: categoryBreakdown.slice(0, 5),
      recommendations,
      savingsRate,
      projectedMonthlySpend,
    };
  }

  /**
   * Analyze spending patterns for MoM comparison
   */
  private analyzeSpendingPatterns(transactions: Transaction[]): SpendingPattern[] {
    const now = new Date();
    const currentMonthStart = getMonthStart(now);
    const previousMonthStart = getMonthStart(new Date(now.getFullYear(), now.getMonth() - 1));
    const previousMonthEnd = currentMonthStart - 1;

    const categorySpending = new Map<string, { current: number; previous: number; name: string }>();

    transactions.forEach(t => {
      if (t.type !== 'expense') return;
      
      const catId = t.categoryId || 'uncategorized';
      const catName = t.categoryName || 'Uncategorized';
      
      if (!categorySpending.has(catId)) {
        categorySpending.set(catId, { current: 0, previous: 0, name: catName });
      }
      
      const data = categorySpending.get(catId)!;
      if (t.date >= currentMonthStart) {
        data.current += t.amount;
      } else if (t.date >= previousMonthStart && t.date <= previousMonthEnd) {
        data.previous += t.amount;
      }
    });

    return Array.from(categorySpending.entries())
      .filter(([_, data]) => data.current > 0 || data.previous > 0)
      .map(([catId, data]) => {
        const change = data.current - data.previous;
        const changePercentage = data.previous > 0 ? (change / data.previous) * 100 : 0;
        let trend: 'up' | 'down' | 'stable' = 'stable';
        if (Math.abs(changePercentage) > 10) {
          trend = change > 0 ? 'up' : 'down';
        }
        
        return {
          categoryId: catId,
          categoryName: data.name,
          currentMonth: data.current,
          previousMonth: data.previous,
          change,
          changePercentage,
          trend,
        };
      })
      .sort((a, b) => Math.abs(b.changePercentage) - Math.abs(a.changePercentage));
  }

  /**
   * Generate insights from spending patterns
   */
  private generateSpendingInsights(patterns: SpendingPattern[], now: number): AIInsight[] {
    const insights: AIInsight[] = [];

    patterns.forEach(pattern => {
      // Significant increase
      if (pattern.trend === 'up' && pattern.changePercentage > 20 && pattern.currentMonth > 50) {
        insights.push({
          id: `spending_up_${pattern.categoryId}_${now}`,
          type: 'spending',
          title: 'Spending Increase Alert',
          description: `Your ${pattern.categoryName} spending is ${pattern.changePercentage.toFixed(0)}% higher than last month ($${pattern.previousMonth.toFixed(0)} → $${pattern.currentMonth.toFixed(0)})`,
          severity: pattern.changePercentage > 50 ? 'critical' : 'warning',
          categoryId: pattern.categoryId,
          amount: pattern.currentMonth,
          percentage: pattern.changePercentage,
          action: {
            label: 'View Transactions',
            route: '/transactions',
          },
          createdAt: now,
        });
      }

      // Significant decrease (savings opportunity to highlight)
      if (pattern.trend === 'down' && pattern.changePercentage < -20 && pattern.previousMonth > 50) {
        insights.push({
          id: `spending_down_${pattern.categoryId}_${now}`,
          type: 'trend',
          title: 'Great Savings Progress!',
          description: `Your ${pattern.categoryName} spending decreased by ${Math.abs(pattern.changePercentage).toFixed(0)}% compared to last month. Keep it up!`,
          severity: 'info',
          categoryId: pattern.categoryId,
          amount: pattern.currentMonth,
          percentage: Math.abs(pattern.changePercentage),
          createdAt: now,
        });
      }
    });

    return insights;
  }

  /**
   * Analyze budget health for all budgets
   */
  private analyzeBudgetHealth(budgets: Budget[], currentDate: Date): BudgetHealth[] {
    const daysRemaining = getDaysRemaining(currentDate);
    const totalDays = getDaysInMonth(currentDate);

    return budgets
      .filter(b => b.isActive && b.period === 'monthly')
      .map(budget => {
        const spent = budget.spent || 0;
        const remaining = budget.amount - spent;
        const percentageUsed = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
        
        // Project spending based on current pace
        const daysPassed = totalDays - daysRemaining;
        const dailySpend = daysPassed > 0 ? spent / daysPassed : 0;
        const projectedSpend = dailySpend * totalDays;
        
        // Determine risk level
        const isOverBudget = spent > budget.amount;
        const isAtRisk = !isOverBudget && projectedSpend > budget.amount;

        return {
          budgetId: budget.id,
          categoryName: budget.categoryName || 'Uncategorized',
          budgetAmount: budget.amount,
          spent,
          remaining,
          percentageUsed,
          daysRemaining,
          projectedSpend,
          isAtRisk,
          isOverBudget,
        };
      })
      .sort((a, b) => b.percentageUsed - a.percentageUsed);
  }

  /**
   * Generate insights from budget health analysis
   */
  private generateBudgetInsights(healthData: BudgetHealth[], now: number): AIInsight[] {
    const insights: AIInsight[] = [];

    healthData.forEach(health => {
      // Over budget
      if (health.isOverBudget) {
        insights.push({
          id: `budget_over_${health.budgetId}_${now}`,
          type: 'budget',
          title: 'Budget Exceeded',
          description: `You've exceeded your ${health.categoryName} budget by $${(health.spent - health.budgetAmount).toFixed(2)} (${health.percentageUsed.toFixed(0)}% used)`,
          severity: 'critical',
          amount: health.spent,
          percentage: health.percentageUsed,
          action: {
            label: 'View Budget',
            route: '/budgets',
          },
          createdAt: now,
        });
      }
      // At risk of exceeding
      else if (health.isAtRisk && health.daysRemaining > 0) {
        insights.push({
          id: `budget_risk_${health.budgetId}_${now}`,
          type: 'budget',
          title: 'Budget at Risk',
          description: `You're on track to exceed your ${health.categoryName} budget by month end. Projected: $${health.projectedSpend.toFixed(0)} vs Budget: $${health.budgetAmount.toFixed(0)}`,
          severity: 'warning',
          amount: health.spent,
          percentage: health.percentageUsed,
          action: {
            label: 'Adjust Budget',
            route: '/budgets',
          },
          createdAt: now,
        });
      }
      // High usage warning (>80% with significant days remaining)
      else if (health.percentageUsed >= 80 && health.daysRemaining > 5) {
        insights.push({
          id: `budget_high_${health.budgetId}_${now}`,
          type: 'budget',
          title: 'Budget Nearly Exhausted',
          description: `You've used ${health.percentageUsed.toFixed(0)}% of your ${health.categoryName} budget with ${health.daysRemaining} days remaining`,
          severity: 'warning',
          amount: health.spent,
          percentage: health.percentageUsed,
          action: {
            label: 'Review Spending',
            route: '/transactions',
          },
          createdAt: now,
        });
      }
    });

    return insights;
  }

  /**
   * Detect unusual spending patterns/anomalies
   */
  private detectAnomalies(
    recentTransactions: Transaction[],
    allTransactions: Transaction[]
  ): Array<{
    categoryId: string;
    categoryName: string;
    amount: number;
    averageAmount: number;
    deviation: number;
  }> {
    if (allTransactions.length < 10) return [];

    const categoryStats = new Map<string, { amounts: number[]; name: string }>();

    // Calculate historical averages
    allTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const catId = t.categoryId || 'uncategorized';
        if (!categoryStats.has(catId)) {
          categoryStats.set(catId, { amounts: [], name: t.categoryName || 'Uncategorized' });
        }
        categoryStats.get(catId)!.amounts.push(t.amount);
      });

    const anomalies: Array<{
      categoryId: string;
      categoryName: string;
      amount: number;
      averageAmount: number;
      deviation: number;
    }> = [];

    // Check recent transactions against averages
    const now = Date.now();
    const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;

    recentTransactions
      .filter(t => t.type === 'expense' && t.date >= oneWeekAgo)
      .forEach(t => {
        const catId = t.categoryId || 'uncategorized';
        const stats = categoryStats.get(catId);
        if (!stats || stats.amounts.length < 3) return;

        const avg = stats.amounts.reduce((a, b) => a + b, 0) / stats.amounts.length;
        const stdDev = Math.sqrt(
          stats.amounts.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / stats.amounts.length
        );

        // Flag if transaction is 2+ standard deviations above average
        if (t.amount > avg + 2 * stdDev && t.amount > avg * 1.5) {
          anomalies.push({
            categoryId: catId,
            categoryName: stats.name,
            amount: t.amount,
            averageAmount: avg,
            deviation: ((t.amount - avg) / avg) * 100,
          });
        }
      });

    // Remove duplicates (keep highest deviation per category)
    const seen = new Set<string>();
    return anomalies
      .sort((a, b) => b.deviation - a.deviation)
      .filter(a => {
        if (seen.has(a.categoryId)) return false;
        seen.add(a.categoryId);
        return true;
      });
  }

  /**
   * Generate anomaly insights
   */
  private generateAnomalyInsights(
    anomalies: Array<{
      categoryId: string;
      categoryName: string;
      amount: number;
      averageAmount: number;
      deviation: number;
    }>,
    now: number
  ): AIInsight[] {
    return anomalies.map(a => ({
      id: `anomaly_${a.categoryId}_${now}`,
      type: 'alert',
      title: 'Unusual Spending Detected',
      description: `You spent $${a.amount.toFixed(2)} on ${a.categoryName}, which is ${a.deviation.toFixed(0)}% higher than your average of $${a.averageAmount.toFixed(2)}`,
      severity: a.deviation > 100 ? 'critical' : 'warning',
      categoryId: a.categoryId,
      amount: a.amount,
      percentage: a.deviation,
      action: {
        label: 'Review',
        route: '/transactions',
      },
      createdAt: now,
    }));
  }

  /**
   * Identify savings opportunities
   */
  private identifySavingsOpportunities(transactions: Transaction[]): {
    smallTransactions: { count: number; total: number };
    weekendSpending: { weekend: number; weekday: number; ratio: number };
    recurringCharges: RecurringTransaction[];
    topCategory?: { name: string; percentage: number; amount: number };
  } {
    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    const recentTransactions = transactions.filter(t => t.date >= thirtyDaysAgo && t.type === 'expense');

    // Small transactions
    const smallTransactions = recentTransactions.filter(t => t.amount < 10);
    const smallTotal = smallTransactions.reduce((sum, t) => sum + t.amount, 0);

    // Weekend vs weekday spending
    const weekendSpending = recentTransactions.filter(t => {
      const day = new Date(t.date).getDay();
      return day === 0 || day === 6;
    });
    const weekdaySpending = recentTransactions.filter(t => {
      const day = new Date(t.date).getDay();
      return day >= 1 && day <= 5;
    });

    const weekendTotal = weekendSpending.reduce((sum, t) => sum + t.amount, 0);
    const weekdayTotal = weekdaySpending.reduce((sum, t) => sum + t.amount, 0);
    const weekendCount = weekendSpending.length || 1;
    const weekdayCount = weekdaySpending.length || 1;
    const avgWeekend = weekendTotal / weekendCount;
    const avgWeekday = weekdayTotal / weekdayCount;

    // Recurring pattern detection
    const recurringCharges = this.detectRecurringPatterns(recentTransactions);

    // Top category dominance
    const categoryTotals = new Map<string, { name: string; amount: number }>();
    recentTransactions.forEach(t => {
      const key = t.categoryId || 'uncategorized';
      const name = t.categoryName || 'Uncategorized';
      if (!categoryTotals.has(key)) {
        categoryTotals.set(key, { name, amount: 0 });
      }
      categoryTotals.get(key)!.amount += t.amount;
    });

    const totalSpent = recentTransactions.reduce((sum, t) => sum + t.amount, 0);
    let topCategory: { name: string; percentage: number; amount: number } | undefined;
    
    const topCat = Array.from(categoryTotals.entries())
      .sort((a, b) => b[1].amount - a[1].amount)[0];
    
    if (topCat && totalSpent > 0) {
      const percentage = (topCat[1].amount / totalSpent) * 100;
      if (percentage > 35) {
        topCategory = {
          name: topCat[1].name,
          percentage,
          amount: topCat[1].amount,
        };
      }
    }

    return {
      smallTransactions: { count: smallTransactions.length, total: smallTotal },
      weekendSpending: {
        weekend: weekendTotal,
        weekday: weekdayTotal,
        ratio: avgWeekday > 0 ? avgWeekend / avgWeekday : 0,
      },
      recurringCharges,
      topCategory,
    };
  }

  /**
   * Detect recurring transaction patterns
   */
  private detectRecurringPatterns(transactions: Transaction[]): RecurringTransaction[] {
    const amountGroups = new Map<number, Transaction[]>();
    
    transactions.forEach(t => {
      const roundedAmount = Math.round(t.amount);
      if (!amountGroups.has(roundedAmount)) {
        amountGroups.set(roundedAmount, []);
      }
      amountGroups.get(roundedAmount)!.push(t);
    });

    const recurring: RecurringTransaction[] = [];
    
    amountGroups.forEach((txns, amount) => {
      if (txns.length >= 2) {
        // Group by category
        const byCategory = new Map<string, Transaction[]>();
        txns.forEach(t => {
          const catId = t.categoryId || 'uncategorized';
          if (!byCategory.has(catId)) {
            byCategory.set(catId, []);
          }
          byCategory.get(catId)!.push(t);
        });

        byCategory.forEach((catTxns, catId) => {
          if (catTxns.length >= 2) {
            const sorted = catTxns.sort((a, b) => a.date - b.date);
            const intervals: number[] = [];
            for (let i = 1; i < sorted.length; i++) {
              const daysDiff = (sorted[i].date - sorted[i-1].date) / (1000 * 60 * 60 * 24);
              intervals.push(daysDiff);
            }

            const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
            let frequency: 'weekly' | 'monthly' = 'monthly';
            if (avgInterval >= 6 && avgInterval <= 8) frequency = 'weekly';
            else if (avgInterval >= 25 && avgInterval <= 35) frequency = 'monthly';
            else return;

            const estimatedMonthlyCost = frequency === 'weekly' ? amount * 4.33 : amount;
            
            recurring.push({
              categoryId: catId,
              categoryName: catTxns[0].categoryName || 'Unknown',
              amount,
              frequency,
              estimatedMonthlyCost,
            });
          }
        });
      }
    });

    return recurring.sort((a, b) => b.estimatedMonthlyCost - a.estimatedMonthlyCost);
  }

  /**
   * Generate savings opportunity insights
   */
  private generateSavingsInsights(
    opportunities: {
      smallTransactions: { count: number; total: number };
      weekendSpending: { weekend: number; weekday: number; ratio: number };
      recurringCharges: RecurringTransaction[];
      topCategory?: { name: string; percentage: number; amount: number };
    },
    now: number
  ): AIInsight[] {
    const insights: AIInsight[] = [];

    // Small transactions adding up
    if (opportunities.smallTransactions.count > 15 && opportunities.smallTransactions.total > 100) {
      insights.push({
        id: `savings_small_${now}`,
        type: 'saving',
        title: 'Micro-Expenses Adding Up',
        description: `You've made ${opportunities.smallTransactions.count} small purchases under $10, totaling $${opportunities.smallTransactions.total.toFixed(2)}. These can add up quickly!`,
        severity: 'info',
        amount: opportunities.smallTransactions.total,
        action: {
          label: 'See Details',
          route: '/transactions',
        },
        createdAt: now,
      });
    }

    // Weekend spending spike
    if (opportunities.weekendSpending.ratio > 1.5) {
      insights.push({
        id: `savings_weekend_${now}`,
        type: 'saving',
        title: 'Weekend Spending Spike',
        description: 'Your average weekend spending is significantly higher than weekdays. Consider planning budget-friendly weekend activities.',
        severity: 'info',
        createdAt: now,
      });
    }

    // Subscription review reminder
    const monthlyRecurring = opportunities.recurringCharges
      .filter(r => r.frequency === 'monthly')
      .reduce((sum, r) => sum + r.estimatedMonthlyCost, 0);
    
    if (monthlyRecurring > 50) {
      insights.push({
        id: `savings_subscriptions_${now}`,
        type: 'saving',
        title: 'Review Your Subscriptions',
        description: `You have approximately $${monthlyRecurring.toFixed(2)}/month in recurring charges. Review them regularly to cancel unused subscriptions.`,
        severity: 'info',
        amount: monthlyRecurring,
        createdAt: now,
      });
    }

    // Category dominance
    if (opportunities.topCategory && opportunities.topCategory.percentage > 40) {
      insights.push({
        id: `savings_dominance_${now}`,
        type: 'saving',
        title: 'Category Spending Concentration',
        description: `${opportunities.topCategory.name} represents ${opportunities.topCategory.percentage.toFixed(0)}% of your spending. Consider setting a specific budget for this category.`,
        severity: 'info',
        amount: opportunities.topCategory.amount,
        percentage: opportunities.topCategory.percentage,
        action: {
          label: 'Set Budget',
          route: '/budgets',
        },
        createdAt: now,
      });
    }

    return insights;
  }

  /**
   * Analyze spending trends over time
   */
  private analyzeTrends(transactions: Transaction[]): {
    monthlyTotals: Array<{ month: string; income: number; expense: number }>;
    currentTrend: 'increasing' | 'decreasing' | 'stable';
  } {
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

    const monthlyTotals = Array.from(monthly.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, data]) => ({ month, ...data }));

    let currentTrend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (monthlyTotals.length >= 2) {
      const current = monthlyTotals[monthlyTotals.length - 1];
      const previous = monthlyTotals[monthlyTotals.length - 2];
      const change = ((current.expense - previous.expense) / previous.expense) * 100;
      
      if (change > 15) currentTrend = 'increasing';
      else if (change < -15) currentTrend = 'decreasing';
    }

    return { monthlyTotals, currentTrend };
  }

  /**
   * Generate trend insights
   */
  private generateTrendInsights(
    trends: {
      monthlyTotals: Array<{ month: string; income: number; expense: number }>;
      currentTrend: 'increasing' | 'decreasing' | 'stable';
    },
    now: number
  ): AIInsight[] {
    const insights: AIInsight[] = [];

    if (trends.monthlyTotals.length >= 2) {
      const current = trends.monthlyTotals[trends.monthlyTotals.length - 1];
      const previous = trends.monthlyTotals[trends.monthlyTotals.length - 2];
      const change = ((current.expense - previous.expense) / previous.expense) * 100;

      if (change > 20) {
        insights.push({
          id: `trend_increase_${now}`,
          type: 'trend',
          title: 'Overall Spending Increase',
          description: `Your total spending increased by ${change.toFixed(1)}% compared to last month. Review your budget categories to identify where to cut back.`,
          severity: 'warning',
          percentage: change,
          action: {
            label: 'Review Budget',
            route: '/budgets',
          },
          createdAt: now,
        });
      } else if (change < -15) {
        insights.push({
          id: `trend_decrease_${now}`,
          type: 'trend',
          title: 'Great Month for Savings!',
          description: `Your total spending decreased by ${Math.abs(change).toFixed(1)}% compared to last month. You're on track to meet your savings goals!`,
          severity: 'info',
          percentage: Math.abs(change),
          createdAt: now,
        });
      }
    }

    return insights;
  }

  /**
   * Generate personalized recommendations
   */
  private generateRecommendations(
    transactions: Transaction[],
    balance: { income: number; expense: number; balance: number },
    budgets: Budget[],
    savingsRate: number,
    categoryBreakdown: CategoryBreakdown[]
  ): string[] {
    const recommendations: string[] = [];

    // Savings rate recommendations
    if (savingsRate < 0) {
      recommendations.push('💡 You\'re spending more than you earn. Review your essential vs non-essential expenses immediately.');
    } else if (savingsRate < 10) {
      recommendations.push('💡 Try to save at least 10% of your income. Start by cutting back on non-essential expenses.');
    } else if (savingsRate > 30) {
      recommendations.push('🌟 Excellent savings rate! You\'re saving more than 30% of your income. Consider investing your surplus.');
    }

    // Emergency fund recommendation
    const monthlyExpense = balance.expense;
    const monthsOfExpenses = monthlyExpense > 0 ? balance.balance / monthlyExpense : 0;
    if (monthsOfExpenses < 3) {
      recommendations.push('🛡️ Build an emergency fund covering 3-6 months of expenses. Start with a small automatic transfer each payday.');
    }

    // Budget recommendations
    const overBudgetCount = budgets.filter(b => b.isOverBudget).length;
    if (overBudgetCount > 0) {
      recommendations.push(`⚠️ ${overBudgetCount} of your budgets are currently exceeded. Review and adjust your budget allocations.`);
    }

    // Category-specific recommendations
    const diningCategory = categoryBreakdown.find(c => 
      c.categoryName.toLowerCase().includes('dining') || 
      c.categoryName.toLowerCase().includes('restaurant') ||
      c.categoryName.toLowerCase().includes('food')
    );
    if (diningCategory && diningCategory.percentage > 20) {
      recommendations.push('🍽️ Dining out represents a significant portion of your spending. Try meal prepping to reduce food costs.');
    }

    // Subscription reminder
    if (budgets.length === 0) {
      recommendations.push('🎯 You haven\'t set any budgets yet. Setting budgets helps you track and control your spending.');
    }

    // Income diversification
    const incomeSources = new Set(transactions.filter(t => t.type === 'income').map(t => t.categoryName || 'Other'));
    if (incomeSources.size === 1 && balance.income > 0) {
      recommendations.push('💼 You have a single income source. Consider diversifying with side income or passive income streams.');
    }

    return recommendations;
  }

  /**
   * Predict next month's spending using simple linear regression
   */
  predictSpending(transactions: Transaction[]): number {
    if (transactions.length === 0) return 0;

    const monthly = new Map<string, number>();

    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const date = new Date(t.date);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        monthly.set(key, (monthly.get(key) || 0) + t.amount);
      });

    const monthlyTotals = Array.from(monthly.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([_, amount]) => amount);

    if (monthlyTotals.length < 2) {
      return monthlyTotals[0] || transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    }

    // Simple linear regression
    const n = monthlyTotals.length;
    const sumX = monthlyTotals.reduce((sum, _, i) => sum + i, 0);
    const sumY = monthlyTotals.reduce((sum, m) => sum + m, 0);
    const sumXY = monthlyTotals.reduce((sum, m, i) => sum + i * m, 0);
    const sumXX = monthlyTotals.reduce((sum, _, i) => sum + i * i, 0);

    const denominator = n * sumXX - sumX * sumX;
    if (denominator === 0) return monthlyTotals[monthlyTotals.length - 1];

    const slope = (n * sumXY - sumX * sumY) / denominator;
    const intercept = (sumY - slope * sumX) / n;

    return Math.max(0, slope * n + intercept);
  }

  /**
   * Calculate category breakdown from transactions
   */
  calculateCategoryBreakdown(transactions: Transaction[]): CategoryBreakdown[] {
    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    
    const categoryMap = new Map<string, CategoryBreakdown>();

    transactions
      .filter(t => t.type === 'expense' && t.date >= thirtyDaysAgo)
      .forEach(t => {
        const key = t.categoryId || 'uncategorized';
        if (!categoryMap.has(key)) {
          categoryMap.set(key, {
            categoryId: key,
            categoryName: t.categoryName || 'Uncategorized',
            categoryColor: t.categoryColor || '#999',
            categoryIcon: t.categoryIcon || 'help-circle',
            amount: 0,
            percentage: 0,
            count: 0,
          });
        }
        const cat = categoryMap.get(key)!;
        cat.amount += t.amount;
        cat.count += 1;
      });

    const totalSpent = Array.from(categoryMap.values()).reduce((sum, c) => sum + c.amount, 0);
    
    return Array.from(categoryMap.values())
      .map(c => ({
        ...c,
        percentage: totalSpent > 0 ? parseFloat(((c.amount / totalSpent) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }
}

export const aiInsightsService = new AIInsightsService();

// ============================================
// NLP Parser Exports
// ============================================
export {
  parseUserInput,
  findBestCategory,
  isConfirmation,
  isNegation,
  generateConfirmationMessage,
  generateFollowUpQuestion,
  generateIntentSummary,
  type IntentType,
  type ParsedIntent,
  type ParsedEntities,
  type TransactionType,
  type ParsedDate,
} from './nlpParser';

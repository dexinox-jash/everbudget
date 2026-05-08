/**
 * Budget Page
 * Budget management with category tracking
 */

import { motion } from 'framer-motion';
import { AlertTriangle, TrendingUp, Wallet } from 'lucide-react';
import { AnimatedCard } from '@components/common/AnimatedCard';
import { ProgressRing } from '@components/common/ProgressRing';

const categories = [
  { id: '1', name: 'Food', percentage: 105, icon: AlertTriangle, overBudget: true },
  { id: '2', name: 'Transport', percentage: 62, icon: TrendingUp, overBudget: false },
  { id: '3', name: 'Leisure', percentage: 38, icon: Wallet, overBudget: false },
];

const insights = [
  { id: '1', title: 'Reduce Food budget by $50', subtitle: 'Suggested Adjustment', type: 'adjustment' },
  { id: '2', title: 'Move $30 to Emergency Fund', subtitle: 'Smart Move', type: 'smart' },
];

export const BudgetPage = () => {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-display font-bold text-foreground">Budget Hub</h1>
        <p className="text-muted-foreground mt-1">Track your spending and stay on target</p>
      </motion.div>
      
      {/* Spending Overview */}
      <AnimatedCard className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-sm text-muted-foreground mb-2">Total Spent this Month</p>
          <p className="text-4xl font-display font-bold text-foreground">$1,687.50</p>
          <div className="mt-4 h-3 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '75%' }}
              transition={{ duration: 1, delay: 0.3 }}
              className="h-full bg-coral-500 rounded-full"
            />
          </div>
          <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground">
            <span>9 days left in billing cycle</span>
          </div>
        </div>
        <div className="flex justify-end items-start">
          <div className="text-right">
            <p className="text-sm text-coral-500 font-medium mb-1">Remaining</p>
            <p className="text-3xl font-display font-bold text-foreground">$562.50</p>
          </div>
        </div>
      </AnimatedCard>
      
      {/* Overspending Alert */}
      <AnimatedCard className="bg-red-500/5 border-red-500/20">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-red-500 rounded-xl">
            <AlertTriangle className="text-white" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-1">Dining budget exceeded</h3>
            <p className="text-sm text-muted-foreground">
              You've spent $45.20 more than your monthly target for Food & Drinks.
            </p>
          </div>
        </div>
      </AnimatedCard>
      
      {/* Category Health */}
      <div>
        <h2 className="text-xl font-display font-semibold mb-4">Category Health</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {categories.map((category, index) => (
            <AnimatedCard key={category.id} delay={index * 0.1} className="flex flex-col items-center">
              <ProgressRing
                percentage={category.percentage}
                icon={category.icon}
                label={category.name}
                color={category.overBudget ? '#EF4444' : '#EC5B13'}
                delay={index * 0.1}
              />
            </AnimatedCard>
          ))}
        </div>
      </div>
      
      {/* AI Insights */}
      <div>
        <h2 className="text-xl font-display font-semibold mb-4">AI Insights</h2>
        <AnimatedCard className="bg-coral-500/5 border-coral-500/10">
          <p className="text-muted-foreground mb-4">
            Based on your spending patterns, you're likely to save{' '}
            <span className="font-bold text-coral-500">$120</span> by month-end.
          </p>
          <div className="space-y-3">
            {insights.map((insight) => (
              <div
                key={insight.id}
                className="flex items-center justify-between p-3 bg-card rounded-lg"
              >
                <div>
                  <p className="text-xs text-muted-foreground uppercase">{insight.subtitle}</p>
                  <p className="font-medium text-foreground">{insight.title}</p>
                </div>
                <button className="text-coral-500 font-medium text-sm hover:underline">
                  Apply
                </button>
              </div>
            ))}
          </div>
        </AnimatedCard>
      </div>
    </div>
  );
};

export default BudgetPage;

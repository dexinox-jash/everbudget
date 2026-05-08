/**
 * Analytics Page
 * Spending analytics and forecasts
 */

import { motion } from 'framer-motion';
import { TrendingUp, Calendar, AlertTriangle, Snowflake, Brain, Home, Zap } from 'lucide-react';
import { AnimatedCard } from '@components/common/AnimatedCard';

const predictedExpenses = [
  { id: '1', name: 'Monthly Rent', due: 'Due in 4 days', amount: 1850, icon: Home },
  { id: '2', name: 'Power Bill (Est.)', due: 'Due in 12 days', amount: 142.30, icon: Zap },
];

export const AnalyticsPage = () => {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Trends & Analytics</h1>
          <p className="text-muted-foreground mt-1">Insights into your spending patterns</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors">
          <Calendar size={18} />
          This Month
        </button>
      </motion.div>
      
      {/* Forecast Card */}
      <AnimatedCard>
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-foreground">Spending Projection</h3>
          <span className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-sm font-medium rounded-full">
            AI Prediction
          </span>
        </div>
        
        <div className="mb-6">
          <p className="text-4xl font-display font-bold text-foreground">$3,420.50</p>
          <div className="flex items-center gap-2 mt-2">
            <TrendingUp size={16} className="text-coral-500" />
            <span className="text-coral-500 font-medium">+12%</span>
            <span className="text-muted-foreground text-sm">vs. last month</span>
          </div>
        </div>
        
        {/* Chart placeholder */}
        <div className="h-48 bg-accent rounded-xl flex items-end justify-between p-4 gap-2">
          {[40, 65, 45, 80, 55, 90, 70].map((height, i) => (
            <motion.div
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${height}%` }}
              transition={{ duration: 0.8, delay: i * 0.1 }}
              className="flex-1 bg-coral-500 rounded-t-lg opacity-80 hover:opacity-100 transition-opacity"
            />
          ))}
        </div>
        
        <div className="flex justify-between mt-4 text-sm text-muted-foreground">
          <span>W1</span>
          <span>W2</span>
          <span>W3</span>
          <span>W4</span>
          <span className="text-coral-500 font-medium">FORECAST</span>
        </div>
      </AnimatedCard>
      
      {/* Budget Alert */}
      <AnimatedCard className="bg-coral-500 border-0">
        <div className="flex items-start gap-4">
          <div className="p-2 bg-white/20 rounded-lg">
            <AlertTriangle className="text-white" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-white mb-1">Budget Alert</h3>
            <p className="text-white/90">
              At current rate, you'll exceed your <span className="font-bold underline">Dining</span> budget by Friday. 
              Consider eating in for the next 3 days.
            </p>
          </div>
        </div>
      </AnimatedCard>
      
      {/* Pattern Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatedCard delay={0.1}>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-500/10 rounded-xl">
              <Snowflake className="text-blue-500" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Seasonal Pattern</p>
              <p className="font-medium text-foreground">Utilities increase 15% during winter months.</p>
            </div>
          </div>
        </AnimatedCard>
        
        <AnimatedCard delay={0.2}>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-purple-500/10 rounded-xl">
              <Brain className="text-purple-500" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Anomaly Detected</p>
              <p className="font-medium text-foreground">Double billing found for "Cloud Storage Inc".</p>
            </div>
          </div>
        </AnimatedCard>
      </div>
      
      {/* Predicted Expenses */}
      <div>
        <h2 className="text-xl font-display font-semibold mb-4">Top Predicted Expenses</h2>
        <div className="space-y-3">
          {predictedExpenses.map((expense) => (
            <AnimatedCard key={expense.id} className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center">
                  <expense.icon size={20} className="text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{expense.name}</p>
                  <p className="text-sm text-muted-foreground">{expense.due}</p>
                </div>
              </div>
              <span className="font-bold text-foreground">${expense.amount.toFixed(2)}</span>
            </AnimatedCard>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;

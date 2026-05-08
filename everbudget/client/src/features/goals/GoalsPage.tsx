/**
 * Goals Page
 * Savings goals tracking with progress
 */

import { motion } from 'framer-motion';
import { Plus, Target, Umbrella, AlertCircle, TrendingDown, Coffee, ShoppingBag } from 'lucide-react';
import { AnimatedCard } from '@components/common/AnimatedCard';
import { AnimatedButton } from '@components/common/AnimatedButton';

const goals = [
  {
    id: '1',
    name: 'Summer Vacation',
    icon: Umbrella,
    current: 1500,
    target: 2000,
    deadline: '42 days',
    color: '#3B82F6',
  },
  {
    id: '2',
    name: 'Emergency Fund',
    icon: AlertCircle,
    current: 4000,
    target: 10000,
    deadline: 'On track',
    color: '#10B981',
  },
];

const microSavings = [
  { id: '1', name: 'Coffee Skip Adjustment', amount: 12.50, icon: Coffee },
  { id: '2', name: 'Impulse Buy Prevention', amount: 45.00, icon: ShoppingBag },
];

export const GoalsPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-display font-bold text-foreground">Smart Goals</h1>
          <p className="text-muted-foreground mt-1">Track and achieve your savings targets</p>
        </motion.div>
        <AnimatedButton icon={<Plus size={20} />}>
          New Goal
        </AnimatedButton>
      </div>
      
      {/* AI Suggestion */}
      <AnimatedCard className="bg-coral-500/5 border-coral-500/20">
        <div className="flex gap-4">
          <div className="p-3 bg-coral-500 rounded-xl h-fit">
            <Target className="text-white" size={24} />
          </div>
          <div>
            <p className="font-semibold text-coral-600 dark:text-coral-400 mb-1">AI Suggestion</p>
            <p className="text-muted-foreground">
              Skip 2 coffees this week to hit your "Summer Vacation" goal{' '}
              <span className="font-bold text-coral-500">3 days early</span>.
            </p>
            <button className="flex items-center gap-1 text-coral-500 font-medium mt-3 text-sm hover:underline">
              Apply Strategy <TrendingDown size={16} />
            </button>
          </div>
        </div>
      </AnimatedCard>
      
      {/* Goals List */}
      <div className="space-y-4">
        <h2 className="text-xl font-display font-semibold">Your Progress</h2>
        
        {goals.map((goal, index) => {
          const percentage = (goal.current / goal.target) * 100;
          return (
            <AnimatedCard key={goal.id} delay={index * 0.1}>
              <div className="flex items-start gap-4 mb-4">
                <div
                  className="p-3 rounded-xl"
                  style={{ backgroundColor: `${goal.color}20` }}
                >
                  <goal.icon size={24} style={{ color: goal.color }} />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-foreground">{goal.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        ${goal.current.toLocaleString()} / ${goal.target.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="h-3 bg-muted rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(percentage, 100)}%` }}
                  transition={{ duration: 1, delay: 0.3 + index * 0.1 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: goal.color }}
                />
              </div>
              
              <div className="flex justify-between mt-3">
                <span className="text-sm font-medium" style={{ color: goal.color }}>
                  {Math.round(percentage)}% completed
                </span>
                <span className="text-sm text-muted-foreground">{goal.deadline}</span>
              </div>
            </AnimatedCard>
          );
        })}
        
        {/* Add New Goal */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="w-full p-6 border-2 border-dashed border-border rounded-2xl flex items-center justify-center gap-3 text-muted-foreground hover:text-foreground hover:border-primary-500/50 transition-colors"
        >
          <Plus size={24} />
          <span className="font-medium">Add New Smart Goal</span>
        </motion.button>
      </div>
      
      {/* Micro Savings */}
      <div>
        <h2 className="text-xl font-display font-semibold mb-4">AI Micro-Savings This Week</h2>
        <div className="space-y-3">
          {microSavings.map((saving) => (
            <AnimatedCard key={saving.id} className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <saving.icon size={20} className="text-coral-500" />
                <span className="font-medium text-foreground">{saving.name}</span>
              </div>
              <span className="font-bold text-emerald-500">+${saving.amount.toFixed(2)}</span>
            </AnimatedCard>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GoalsPage;

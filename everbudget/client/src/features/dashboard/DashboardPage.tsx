/**
 * Dashboard Page
 * Main dashboard with spending overview and AI insights
 */

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  TrendingUp, 
  TrendingDown, 
  Receipt, 
  Wallet,
  AlertTriangle
} from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@store';
import { fetchTransactions } from '@store/slices/transactionsSlice';
import { AnimatedCard } from '@components/common/AnimatedCard';
import { AnimatedButton } from '@components/common/AnimatedButton';
import { GaugeChart } from '@components/common/GaugeChart';
import { Link } from 'react-router-dom';

// Mock data for demo
const recentTransactions = [
  { id: '1', merchant: 'Sushi Samba', amount: -84.50, category: 'dining', date: 'Today', icon: '🍣' },
  { id: '2', merchant: 'Whole Foods', amount: -126.20, category: 'groceries', date: 'Yesterday', icon: '🛒' },
  { id: '3', merchant: 'Upwork Inc.', amount: 450.00, category: 'income', date: 'Yesterday', icon: '💼' },
  { id: '4', merchant: 'Netflix', amount: -15.99, category: 'subscription', date: 'Sep 20', icon: '🎬' },
];

export const DashboardPage = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { items: transactions } = useAppSelector((state) => state.transactions);
  
  useEffect(() => {
    dispatch(fetchTransactions());
  }, [dispatch]);
  
  const spendingLimit = 2500;
  const spent = 1260;
  const remaining = spendingLimit - spent;
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            Hello, {user?.displayName || 'Alex'} 👋
          </h1>
          <p className="text-muted-foreground mt-1">Your financial pulse is stable.</p>
        </div>
        <Link to="/scanner">
          <AnimatedButton icon={<Receipt size={20} />}>
            Scan Receipt
          </AnimatedButton>
        </Link>
      </motion.div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Spending Velocity Card */}
        <AnimatedCard className="lg:col-span-1 flex flex-col items-center justify-center" delay={0.1}>
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4 w-full text-left">
            Spending Velocity
          </p>
          <GaugeChart 
            value={remaining} 
            maxValue={spendingLimit}
            label="Left to spend"
            sublabel={`$${spent.toLocaleString()} of $${spendingLimit.toLocaleString()}`}
          />
          <div className="flex justify-between w-full mt-4 text-sm text-muted-foreground">
            <span>$0</span>
            <span>${spendingLimit.toLocaleString()} Limit</span>
          </div>
        </AnimatedCard>
        
        {/* AI Insight Card */}
        <AnimatedCard 
          className="lg:col-span-2 bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0" 
          delay={0.2}
        >
          <div className="flex items-start gap-4">
            <div className="p-2 bg-white/20 rounded-lg">
              <TrendingUp size={24} className="text-white" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium uppercase tracking-wider text-white/80 mb-2">
                AI Insight
              </p>
              <p className="text-xl font-medium leading-relaxed">
                You're spending <span className="font-bold text-primary-300">23% more</span> on dining out this week.
              </p>
              <motion.button
                whileHover={{ x: 5 }}
                className="flex items-center gap-2 mt-4 text-sm font-medium bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition-colors"
              >
                See details <ArrowRight size={16} />
              </motion.button>
            </div>
          </div>
        </AnimatedCard>
      </div>
      
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <AnimatedCard delay={0.3} className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <Wallet className="text-emerald-500" size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Balance</p>
            <p className="text-2xl font-bold text-foreground">$12,450.00</p>
          </div>
        </AnimatedCard>
        
        <AnimatedCard delay={0.4} className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-coral-500/10 flex items-center justify-center">
            <TrendingDown className="text-coral-500" size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Monthly Spending</p>
            <p className="text-2xl font-bold text-foreground">$1,687.50</p>
          </div>
        </AnimatedCard>
        
        <AnimatedCard delay={0.5} className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <AlertTriangle className="text-amber-500" size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Budget Alerts</p>
            <p className="text-2xl font-bold text-foreground">2 Active</p>
          </div>
        </AnimatedCard>
      </div>
      
      {/* Recent Transactions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-display font-semibold">Recent Transactions</h2>
          <Link to="/transactions" className="text-primary-500 hover:text-primary-600 text-sm font-medium">
            View All
          </Link>
        </div>
        
        <div className="space-y-3">
          {recentTransactions.map((tx, index) => (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              whileHover={{ scale: 1.01, x: 5 }}
              className="flex items-center justify-between p-4 bg-card rounded-xl border border-border hover:border-primary-500/30 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center text-2xl">
                  {tx.icon}
                </div>
                <div>
                  <p className="font-medium text-foreground">{tx.merchant}</p>
                  <p className="text-sm text-muted-foreground capitalize">{tx.category} • {tx.date}</p>
                </div>
              </div>
              <span className={`font-semibold ${tx.amount > 0 ? 'text-emerald-500' : 'text-foreground'}`}>
                {tx.amount > 0 ? '+' : ''}${Math.abs(tx.amount).toFixed(2)}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default DashboardPage;

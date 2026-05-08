/**
 * Transactions Page
 * Full transaction history with filtering
 */

import { motion } from 'framer-motion';
import { Search, Filter, Download } from 'lucide-react';
import { AnimatedCard } from '@components/common/AnimatedCard';

const transactions = [
  { id: '1', merchant: 'Sushi Samba', amount: -84.50, category: 'dining', date: '2024-01-15', icon: '🍣' },
  { id: '2', merchant: 'Whole Foods', amount: -126.20, category: 'groceries', date: '2024-01-14', icon: '🛒' },
  { id: '3', merchant: 'Upwork Inc.', amount: 450.00, category: 'income', date: '2024-01-14', icon: '💼' },
  { id: '4', merchant: 'Netflix', amount: -15.99, category: 'subscription', date: '2024-01-13', icon: '🎬' },
  { id: '5', merchant: 'Shell Gas Station', amount: -45.00, category: 'transport', date: '2024-01-12', icon: '⛽' },
];

export const TransactionsPage = () => {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Transactions</h1>
          <p className="text-muted-foreground mt-1">View and manage your transaction history</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors">
          <Download size={18} />
          Export
        </button>
      </motion.div>
      
      {/* Filters */}
      <AnimatedCard>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
            <input
              type="text"
              placeholder="Search transactions..."
              className="w-full pl-10 pr-4 py-2 bg-accent border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/50"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors">
            <Filter size={18} />
            Filters
          </button>
        </div>
      </AnimatedCard>
      
      {/* Transaction List */}
      <div className="space-y-3">
        {transactions.map((tx, index) => (
          <motion.div
            key={tx.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.01 }}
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
    </div>
  );
};

export default TransactionsPage;

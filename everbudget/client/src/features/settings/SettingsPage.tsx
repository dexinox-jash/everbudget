/**
 * Settings Page
 * Application settings and preferences
 */

import { motion } from 'framer-motion';
import { 
  User, 
  Bell, 
  Shield, 
  CreditCard, 
  Globe, 
  Moon,
  ChevronRight,
  LogOut
} from 'lucide-react';
import { AnimatedCard } from '@components/common/AnimatedCard';
import { useAppDispatch, useAppSelector } from '@store';
import { toggleTheme } from '@store/slices/uiSlice';
import { logout } from '@store/slices/authSlice';

const settingsGroups = [
  {
    title: 'Account',
    items: [
      { icon: User, label: 'Profile Information', action: () => {} },
      { icon: CreditCard, label: 'Linked Accounts', action: () => {} },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { icon: Bell, label: 'Notifications', action: () => {} },
      { icon: Globe, label: 'Language', value: 'English (US)', action: () => {} },
    ],
  },
  {
    title: 'Security',
    items: [
      { icon: Shield, label: 'Security & Privacy', action: () => {} },
    ],
  },
];

export const SettingsPage = () => {
  const dispatch = useAppDispatch();
  const { theme } = useAppSelector((state) => state.ui);
  
  const handleLogout = () => {
    dispatch(logout());
  };
  
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-display font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and preferences</p>
      </motion.div>
      
      {settingsGroups.map((group, groupIndex) => (
        <motion.div
          key={group.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: groupIndex * 0.1 }}
        >
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3 ml-1">
            {group.title}
          </h2>
          <AnimatedCard className="p-0 overflow-hidden">
            {group.items.map((item, itemIndex) => (
              <button
                key={item.label}
                onClick={item.action}
                className={`
                  w-full flex items-center justify-between p-4
                  hover:bg-accent transition-colors
                  ${itemIndex !== group.items.length - 1 ? 'border-b border-border' : ''}
                `}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-coral-500/10 flex items-center justify-center">
                    <item.icon size={20} className="text-coral-500" />
                  </div>
                  <span className="font-medium text-foreground">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {item.value && (
                    <span className="text-sm text-muted-foreground">{item.value}</span>
                  )}
                  <ChevronRight size={18} className="text-muted-foreground" />
                </div>
              </button>
            ))}
          </AnimatedCard>
        </motion.div>
      ))}
      
      {/* Theme Toggle */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3 ml-1">
          Appearance
        </h2>
        <AnimatedCard className="p-0 overflow-hidden">
          <button
            onClick={() => dispatch(toggleTheme())}
            className="w-full flex items-center justify-between p-4 hover:bg-accent transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-coral-500/10 flex items-center justify-center">
                <Moon size={20} className="text-coral-500" />
              </div>
              <span className="font-medium text-foreground">Dark Mode</span>
            </div>
            <div className={`
              w-12 h-6 rounded-full relative transition-colors
              ${theme === 'dark' ? 'bg-coral-500' : 'bg-muted'}
            `}>
              <div className={`
                absolute top-1 w-4 h-4 rounded-full bg-white transition-transform
                ${theme === 'dark' ? 'left-7' : 'left-1'}
              `} />
            </div>
          </button>
        </AnimatedCard>
      </motion.div>
      
      {/* Logout */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 p-4 bg-red-500/5 border border-red-500/20 rounded-xl text-red-500 hover:bg-red-500/10 transition-colors"
        >
          <LogOut size={20} />
          <span className="font-medium">Log Out</span>
        </button>
      </motion.div>
      
      <p className="text-center text-sm text-muted-foreground">
        Everbudget AI v2.4.1 (Build 890)
      </p>
    </div>
  );
};

export default SettingsPage;

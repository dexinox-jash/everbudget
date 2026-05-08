/**
 * Profile Page
 * User profile management
 */

import { motion } from 'framer-motion';
import { Camera, Mail, User } from 'lucide-react';
import { AnimatedCard } from '@components/common/AnimatedCard';
import { AnimatedButton } from '@components/common/AnimatedButton';
import { useAppSelector } from '@store';

export const ProfilePage = () => {
  const { user } = useAppSelector((state) => state.auth);
  
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-display font-bold text-foreground">Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your personal information</p>
      </motion.div>
      
      {/* Avatar Section */}
      <AnimatedCard className="flex flex-col items-center text-center">
        <div className="relative mb-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-coral-500 flex items-center justify-center text-white text-3xl font-bold">
            {user?.displayName?.[0] || 'U'}
          </div>
          <button className="absolute bottom-0 right-0 p-2 bg-card border border-border rounded-full hover:bg-accent transition-colors">
            <Camera size={18} />
          </button>
          <div className="absolute -bottom-1 -right-1 px-2 py-1 bg-coral-500 text-white text-xs font-bold rounded-full">
            PRO
          </div>
        </div>
        <h2 className="text-xl font-semibold text-foreground">{user?.displayName || 'Alex Morgan'}</h2>
        <p className="text-muted-foreground">{user?.email || 'alex@example.com'}</p>
      </AnimatedCard>
      
      {/* Form */}
      <AnimatedCard>
        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Display Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
              <input
                type="text"
                defaultValue={user?.displayName || 'Alex Morgan'}
                className="w-full pl-10 pr-4 py-3 bg-accent border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/50"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
              <input
                type="email"
                defaultValue={user?.email || 'alex@example.com'}
                className="w-full pl-10 pr-4 py-3 bg-accent border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/50"
              />
            </div>
          </div>
          
          <AnimatedButton className="w-full">
            Save Changes
          </AnimatedButton>
        </form>
      </AnimatedCard>
    </div>
  );
};

export default ProfilePage;

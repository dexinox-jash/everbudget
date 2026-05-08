/**
 * Authentication Layout
 * Clean layout for login/register pages with animations
 */

import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ScanLine, TrendingUp, Shield, Sparkles } from 'lucide-react';

const features = [
  { icon: ScanLine, text: 'AI Receipt Scanning' },
  { icon: TrendingUp, text: 'Smart Analytics' },
  { icon: Shield, text: 'Bank-Grade Security' },
  { icon: Sparkles, text: 'Predictive Budgeting' },
];

export const AuthLayout = () => {
  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-5/12 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-950 relative overflow-hidden">
        {/* Background Animations */}
        <div className="absolute inset-0">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute top-20 left-20 w-72 h-72 bg-primary-500/20 rounded-full blur-3xl"
          />
          <motion.div
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{ duration: 10, repeat: Infinity }}
            className="absolute bottom-20 right-20 w-96 h-96 bg-coral-500/20 rounded-full blur-3xl"
          />
        </div>
        
        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-coral-500 flex items-center justify-center">
                <span className="text-white font-bold text-2xl">E</span>
              </div>
              <span className="font-display font-bold text-3xl text-white">
                Everbudget
              </span>
            </div>
            
            <h1 className="text-4xl xl:text-5xl font-display font-bold text-white mb-6">
              Smart Budgeting
              <span className="block text-gradient">Powered by AI</span>
            </h1>
            
            <p className="text-lg text-white/70 mb-12 max-w-md">
              Take control of your finances with intelligent receipt scanning, 
              predictive analytics, and personalized insights.
            </p>
            
            {/* Features */}
            <div className="grid grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.text}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="flex items-center gap-3 text-white/80"
                >
                  <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                    <feature.icon size={20} className="text-primary-400" />
                  </div>
                  <span className="font-medium">{feature.text}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
      
      {/* Right Side - Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <Outlet />
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;

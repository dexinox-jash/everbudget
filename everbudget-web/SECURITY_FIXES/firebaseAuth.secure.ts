/**
 * 🔐 Secure Firebase Authentication Service
 * Enhanced with rate limiting, input validation, and security controls
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import {
  validateEmail,
  validatePassword,
  rateLimiter,
  sanitizeErrorMessage,
  sanitizeInput,
} from './securityUtils';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  currency: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
  name?: string;
}

// ============================================
// SECURITY CONFIGURATION
// ============================================

const SECURITY_CONFIG = {
  rateLimits: {
    login: { maxAttempts: 5, windowMs: 60000 },      // 5 attempts per minute
    signup: { maxAttempts: 3, windowMs: 3600000 },    // 3 attempts per hour
    passwordReset: { maxAttempts: 3, windowMs: 3600000 }, // 3 attempts per hour
  },
};

// ============================================
// USER MAPPING
// ============================================

const mapFirebaseUser = async (firebaseUser: FirebaseUser): Promise<User> => {
  const profileDoc = await getDoc(doc(db, 'profiles', firebaseUser.uid));
  const profile = profileDoc.exists() ? profileDoc.data() : {};
  
  return {
    id: firebaseUser.uid,
    email: firebaseUser.email || '',
    name: sanitizeInput(profile.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || ''),
    avatar: firebaseUser.photoURL || undefined,
    currency: profile.currency || 'USD',
  };
};

// ============================================
// PROFILE MANAGEMENT
// ============================================

const createUserProfile = async (firebaseUser: FirebaseUser, name?: string) => {
  const profileRef = doc(db, 'profiles', firebaseUser.uid);
  const profileDoc = await getDoc(profileRef);
  
  if (!profileDoc.exists()) {
    // Sanitize name before storing
    const sanitizedName = sanitizeInput(
      name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || ''
    ).slice(0, 100);
    
    await setDoc(profileRef, {
      name: sanitizedName,
      email: firebaseUser.email,
      avatar: firebaseUser.photoURL || null,
      currency: 'USD',
      createdAt: new Date().toISOString(),
    });
    
    // Create default categories for new user
    await authService.createDefaultCategories(firebaseUser.uid);
  }
};

// ============================================
// AUTHENTICATION SERVICE
// ============================================

export const authService = {
  
  /**
   * Sign up with email and password
   * Includes validation, rate limiting, and security controls
   */
  async signUp({ email, password, name }: AuthCredentials) {
    // Rate limit check
    const rateLimitKey = `signup:${email.toLowerCase()}`;
    const rateCheck = rateLimiter.checkLimit(
      rateLimitKey,
      SECURITY_CONFIG.rateLimits.signup.maxAttempts,
      SECURITY_CONFIG.rateLimits.signup.windowMs
    );
    
    if (!rateCheck.valid) {
      throw new Error(rateCheck.error);
    }
    
    // Validate email format
    const emailValidation = validateEmail(email);
    if (!emailValidation.valid) {
      throw new Error(emailValidation.error);
    }
    
    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      throw new Error(passwordValidation.error);
    }
    
    // Sanitize name
    const sanitizedName = name ? sanitizeInput(name).slice(0, 100) : undefined;
    
    try {
      const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile with sanitized name
      if (sanitizedName) {
        await updateProfile(firebaseUser, { displayName: sanitizedName });
      }
      
      // Create profile document
      await createUserProfile(firebaseUser, sanitizedName);
      
      // Clear rate limit on success
      rateLimiter.resetLimit(rateLimitKey);
      
      const user = await mapFirebaseUser(firebaseUser);
      return { user, session: firebaseUser };
      
    } catch (error: any) {
      throw new Error(sanitizeErrorMessage(error));
    }
  },

  /**
   * Sign in with email and password
   * Includes rate limiting to prevent brute force attacks
   */
  async signIn({ email, password }: AuthCredentials) {
    // Rate limit check
    const rateLimitKey = `login:${email.toLowerCase()}`;
    const rateCheck = rateLimiter.checkLimit(
      rateLimitKey,
      SECURITY_CONFIG.rateLimits.login.maxAttempts,
      SECURITY_CONFIG.rateLimits.login.windowMs
    );
    
    if (!rateCheck.valid) {
      throw new Error(rateCheck.error);
    }
    
    // Validate email format
    const emailValidation = validateEmail(email);
    if (!emailValidation.valid) {
      throw new Error(emailValidation.error);
    }
    
    try {
      const { user: firebaseUser } = await signInWithEmailAndPassword(auth, email, password);
      
      // Clear rate limit on successful login
      rateLimiter.resetLimit(rateLimitKey);
      
      const user = await mapFirebaseUser(firebaseUser);
      return { user, session: firebaseUser };
      
    } catch (error: any) {
      throw new Error(sanitizeErrorMessage(error));
    }
  },

  /**
   * Sign in with Google
   * Includes rate limiting
   */
  async signInWithGoogle() {
    // Rate limit check per session (using IP would be better but not available client-side)
    const rateLimitKey = `google:${Date.now().toString().slice(0, -5)}`; // Per ~10 second bucket
    const rateCheck = rateLimiter.checkLimit(rateLimitKey, 10, 60000);
    
    if (!rateCheck.valid) {
      throw new Error('Too many sign-in attempts. Please try again later.');
    }
    
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/userinfo.profile');
      provider.addScope('https://www.googleapis.com/auth/userinfo.email');
      
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      
      const { user: firebaseUser } = await signInWithPopup(auth, provider);
      
      // Create profile if new user
      await createUserProfile(firebaseUser);
      
      const user = await mapFirebaseUser(firebaseUser);
      return { user, session: firebaseUser };
      
    } catch (error: any) {
      throw new Error(sanitizeErrorMessage(error));
    }
  },

  /**
   * Sign out
   */
  async signOut() {
    try {
      await firebaseSignOut(auth);
    } catch (error: any) {
      throw new Error(sanitizeErrorMessage(error));
    }
  },

  /**
   * Reset password
   * Includes rate limiting to prevent email abuse
   */
  async resetPassword(email: string) {
    // Rate limit check
    const rateLimitKey = `reset:${email.toLowerCase()}`;
    const rateCheck = rateLimiter.checkLimit(
      rateLimitKey,
      SECURITY_CONFIG.rateLimits.passwordReset.maxAttempts,
      SECURITY_CONFIG.rateLimits.passwordReset.windowMs
    );
    
    if (!rateCheck.valid) {
      throw new Error(rateCheck.error);
    }
    
    // Validate email format
    const emailValidation = validateEmail(email);
    if (!emailValidation.valid) {
      throw new Error(emailValidation.error);
    }
    
    try {
      await sendPasswordResetEmail(auth, email);
      
      // Don't clear rate limit here - keep it to prevent enumeration attacks
      
    } catch (error: any) {
      // Don't reveal if email exists or not
      throw new Error(sanitizeErrorMessage(error));
    }
  },

  /**
   * Get current user
   */
  async getUser(): Promise<User | null> {
    return new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        unsubscribe();
        if (firebaseUser) {
          const user = await mapFirebaseUser(firebaseUser);
          resolve(user);
        } else {
          resolve(null);
        }
      });
    });
  },

  /**
   * Subscribe to auth changes
   */
  onAuthStateChange(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const user = await mapFirebaseUser(firebaseUser);
        callback(user);
      } else {
        callback(null);
      }
    });
  },

  /**
   * Update profile
   */
  async updateProfile(userId: string, updates: { name?: string; currency?: string }) {
    try {
      const sanitizedUpdates: Record<string, any> = {};
      
      if (updates.name !== undefined) {
        sanitizedUpdates.name = sanitizeInput(updates.name).slice(0, 100);
      }
      
      if (updates.currency !== undefined) {
        // Validate currency code (3 uppercase letters)
        if (/^[A-Z]{3}$/.test(updates.currency)) {
          sanitizedUpdates.currency = updates.currency;
        }
      }
      
      await updateDoc(doc(db, 'profiles', userId), sanitizedUpdates);
      
    } catch (error: any) {
      throw new Error(sanitizeErrorMessage(error));
    }
  },

  /**
   * Create default categories for new user
   */
  async createDefaultCategories(userId: string) {
    const defaultCategories = [
      // Income
      { name: 'Salary', icon: '💰', color: '#2E8B57', type: 'income', isDefault: true, sortOrder: 1 },
      { name: 'Freelance', icon: '💻', color: '#4682B4', type: 'income', isDefault: true, sortOrder: 2 },
      { name: 'Investments', icon: '📈', color: '#DAA520', type: 'income', isDefault: true, sortOrder: 3 },
      { name: 'Gifts', icon: '🎁', color: '#FF69B4', type: 'income', isDefault: true, sortOrder: 4 },
      { name: 'Other Income', icon: '💵', color: '#808080', type: 'income', isDefault: true, sortOrder: 5 },
      // Expense
      { name: 'Food & Dining', icon: '🍽️', color: '#FF6347', type: 'expense', isDefault: true, sortOrder: 1 },
      { name: 'Transportation', icon: '🚗', color: '#4169E1', type: 'expense', isDefault: true, sortOrder: 2 },
      { name: 'Shopping', icon: '🛍️', color: '#FF1493', type: 'expense', isDefault: true, sortOrder: 3 },
      { name: 'Entertainment', icon: '🎬', color: '#9370DB', type: 'expense', isDefault: true, sortOrder: 4 },
      { name: 'Bills & Utilities', icon: '💡', color: '#FF8C00', type: 'expense', isDefault: true, sortOrder: 5 },
      { name: 'Health & Medical', icon: '🏥', color: '#DC143C', type: 'expense', isDefault: true, sortOrder: 6 },
      { name: 'Education', icon: '📚', color: '#20B2AA', type: 'expense', isDefault: true, sortOrder: 7 },
      { name: 'Travel', icon: '✈️', color: '#00CED1', type: 'expense', isDefault: true, sortOrder: 8 },
      { name: 'Home & Rent', icon: '🏠', color: '#8B4513', type: 'expense', isDefault: true, sortOrder: 9 },
      { name: 'Other Expense', icon: '📝', color: '#808080', type: 'expense', isDefault: true, sortOrder: 10 },
    ];

    const { collection, addDoc } = await import('firebase/firestore');
    
    for (const cat of defaultCategories) {
      await addDoc(collection(db, 'categories'), {
        ...cat,
        userId,
        createdAt: new Date().toISOString(),
      });
    }
  },
};

export default authService;

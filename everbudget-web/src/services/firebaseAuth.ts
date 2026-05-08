/**
 * 🔐 Firebase Authentication Service
 * Email/Password + Google Sign-In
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

// Convert Firebase user to app user
const mapFirebaseUser = async (firebaseUser: FirebaseUser): Promise<User> => {
  const profileDoc = await getDoc(doc(db, 'profiles', firebaseUser.uid));
  const profile = profileDoc.exists() ? profileDoc.data() : {};
  
  return {
    id: firebaseUser.uid,
    email: firebaseUser.email || '',
    name: profile.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || '',
    avatar: firebaseUser.photoURL || undefined,
    currency: profile.currency || 'USD',
  };
};

// Create user profile in Firestore
const createUserProfile = async (firebaseUser: FirebaseUser, name?: string) => {
  const profileRef = doc(db, 'profiles', firebaseUser.uid);
  const profileDoc = await getDoc(profileRef);
  
  // Only create if doesn't exist
  if (!profileDoc.exists()) {
    await setDoc(profileRef, {
      name: name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || '',
      email: firebaseUser.email,
      avatar: firebaseUser.photoURL || null,
      currency: 'USD',
      createdAt: new Date().toISOString(),
    });
    
    // Create default categories for new user
    await authService.createDefaultCategories(firebaseUser.uid);
  }
};

export const authService = {
  // Sign up with email/password
  async signUp({ email, password, name }: AuthCredentials) {
    const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);
    
    // Update profile with name
    if (name) {
      await updateProfile(firebaseUser, { displayName: name });
    }
    
    // Create profile document and default categories
    await createUserProfile(firebaseUser, name);
    
    const user = await mapFirebaseUser(firebaseUser);
    return { user, session: firebaseUser };
  },

  // Sign in with email/password
  async signIn({ email, password }: AuthCredentials) {
    const { user: firebaseUser } = await signInWithEmailAndPassword(auth, email, password);
    const user = await mapFirebaseUser(firebaseUser);
    return { user, session: firebaseUser };
  },

  // 🔥 Sign in with Google
  async signInWithGoogle() {
    const provider = new GoogleAuthProvider();
    // Add scopes if needed
    provider.addScope('https://www.googleapis.com/auth/userinfo.profile');
    provider.addScope('https://www.googleapis.com/auth/userinfo.email');
    
    // Set custom parameters
    provider.setCustomParameters({
      prompt: 'select_account'
    });
    
    const { user: firebaseUser } = await signInWithPopup(auth, provider);
    
    // Create profile if new user
    await createUserProfile(firebaseUser);
    
    const user = await mapFirebaseUser(firebaseUser);
    return { user, session: firebaseUser };
  },

  // Sign out
  async signOut() {
    await firebaseSignOut(auth);
  },

  // Reset password
  async resetPassword(email: string) {
    await sendPasswordResetEmail(auth, email);
  },

  // Get current user with timeout
  async getUser(): Promise<User | null> {
    console.log('[FirebaseAuth] getUser called');
    return new Promise((resolve, reject) => {
      // Set timeout to prevent infinite waiting
      const timeoutId = setTimeout(() => {
        console.error('[FirebaseAuth] Timeout after 8s');
        unsubscribe();
        reject(new Error('Auth check timed out. Please check your connection.'));
      }, 8000); // 8 second timeout

      console.log('[FirebaseAuth] Setting up onAuthStateChanged listener');
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        console.log('[FirebaseAuth] onAuthStateChanged fired, user:', firebaseUser ? 'exists' : 'null');
        clearTimeout(timeoutId);
        unsubscribe();
        if (firebaseUser) {
          try {
            console.log('[FirebaseAuth] Mapping firebase user to app user');
            const user = await mapFirebaseUser(firebaseUser);
            console.log('[FirebaseAuth] User mapped successfully:', user.email);
            resolve(user);
          } catch (error) {
            console.error('[FirebaseAuth] Error mapping user:', error);
            reject(error);
          }
        } else {
          console.log('[FirebaseAuth] No user found, resolving null');
          resolve(null);
        }
      }, (error) => {
        console.error('[FirebaseAuth] onAuthStateChanged error:', error);
        clearTimeout(timeoutId);
        unsubscribe();
        reject(error);
      });
    });
  },

  // Subscribe to auth changes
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

  // Update profile
  async updateProfile(userId: string, updates: { name?: string; currency?: string }) {
    await updateDoc(doc(db, 'profiles', userId), updates);
  },

  // Create default categories for new user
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

# Firebase Setup Guide for EverBudget Web

## 1. Create Firebase Project

1. Go to [firebase.google.com](https://firebase.google.com) and sign in
2. Click "Go to console" → "Create a project"
3. Name your project (e.g., "everbudget")
4. Disable Google Analytics (optional)
5. Click "Create project"

## 2. Enable Authentication

1. In your project dashboard, click **Build** → **Authentication**
2. Click "Get started"
3. Enable **Email/Password** provider:
   - Click "Email/Password"
   - Toggle "Enable"
   - Save
4. Enable **Google** provider:
   - Click "Google"
   - Toggle "Enable"
   - Add your public-facing name (e.g., "EverBudget")
   - Select a project support email
   - Save

## 3. Create Firestore Database

1. Click **Build** → **Firestore Database**
2. Click "Create database"
3. Choose **Start in production mode** (we'll set up rules below)
4. Select a region close to your users
5. Click "Enable"

## 4. Deploy Security Rules

1. In Firestore Database, click **Rules** tab
2. Replace the rules with the contents of `firestore.rules` file
3. Click "Publish"

## 5. Deploy Indexes

1. In Firestore Database, click **Indexes** tab
2. The indexes will be auto-created as you use the app
3. OR manually add composite indexes from `firestore.indexes.json`

## 6. Get API Credentials

1. Click **Project Overview** (gear icon) → **Project settings**
2. Scroll to "Your apps" section
3. Click **</>** (web app icon)
4. Register app with a nickname (e.g., "everbudget-web")
5. Copy the Firebase config object

## 7. Configure Environment

Create `.env` file in `everbudget-web/`:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
```

## 8. Install Firebase CLI (for hosting)

```bash
npm install -g firebase-tools
```

## 9. Login & Initialize

```bash
firebase login
firebase init hosting
```

When prompted:
- Select your project
- Public directory: `dist`
- Configure as SPA: **Yes**
- Build command: `npm run build`

## 10. Deploy!

```bash
npm run build
firebase deploy
```

Your app will be live at: `https://your-project.web.app`

---

## Features

✅ **Authentication**: Email/password with Firebase Auth
✅ **Database**: Cloud Firestore with real-time sync
✅ **Security**: Firestore rules protect user data
✅ **Hosting**: Free SSL hosting with custom domain support
✅ **Indexes**: Optimized queries for performance

## Free Tier Limits

- **Auth**: 50,000 daily active users
- **Firestore**: 50,000 reads/day, 20,000 writes/day, 1GB storage
- **Hosting**: 10GB/month bandwidth, 1GB storage

Perfect for personal use and small projects! 🚀

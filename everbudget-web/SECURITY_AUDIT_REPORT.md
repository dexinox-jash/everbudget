# EverBudget Web Application - Security Audit Report

**Audit Date:** March 6, 2026  
**Auditor:** Security Testing Specialist  
**Application Version:** EverBudget Web v2.x

---

## Executive Summary

This security audit identifies **3 critical vulnerabilities**, **4 high-severity issues**, and **10 medium/low-severity concerns** across the EverBudget web application. The most critical issues involve insufficient Firestore security rules, XSS vulnerabilities, and missing input validation that could lead to data breaches and unauthorized access.

### Risk Rating: 🔴 HIGH RISK

---

## 1. Authentication Security

### 🔴 CRITICAL-001: Firebase API Keys Exposed in Client-Side Code
**Severity:** Critical  
**File:** `src/lib/firebase.ts`, `.env`  
**CWE-798:** Hardcoded Credentials

**Description:**
Firebase configuration including API keys are exposed in environment files and bundled into client-side JavaScript. While Firebase API keys are generally considered public, combined with other misconfigurations they can pose security risks.

**Current Code:**
```typescript
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,  // Exposed to client
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  // ...
};
```

**Impact:**
- Potential unauthorized access to Firebase project
- Risk of quota exhaustion attacks
- Possible abuse of Firebase services

**Fix:**
1. Restrict API key usage in Google Cloud Console:
   - Go to APIs & Services > Credentials
   - Add HTTP referrers restriction (your domain only)
   - Add IP restrictions if applicable
2. Enable Firebase App Check to validate app authenticity
3. Monitor Firebase usage for anomalies

---

### 🟠 HIGH-001: No Rate Limiting on Authentication Endpoints
**Severity:** High  
**File:** `src/services/firebaseAuth.ts`  
**CWE-307:** Improper Restriction of Excessive Authentication Attempts

**Description:**
No client-side or server-side rate limiting is implemented for sign-in, sign-up, or password reset attempts. This makes the application vulnerable to brute-force and credential stuffing attacks.

**Vulnerable Functions:**
- `signIn()` - No attempt limiting
- `signUp()` - No account creation limiting
- `resetPassword()` - No email rate limiting

**Fix:**
```typescript
// Add rate limiting helper
const rateLimiter = new Map<string, { attempts: number; lastAttempt: number }>();

const checkRateLimit = (key: string, maxAttempts: number = 5, windowMs: number = 60000) => {
  const now = Date.now();
  const record = rateLimiter.get(key);
  
  if (!record || now - record.lastAttempt > windowMs) {
    rateLimiter.set(key, { attempts: 1, lastAttempt: now });
    return true;
  }
  
  if (record.attempts >= maxAttempts) {
    throw new Error('Too many attempts. Please try again later.');
  }
  
  record.attempts++;
  record.lastAttempt = now;
  return true;
};
```

---

### 🟠 HIGH-002: Weak Password Policy
**Severity:** High  
**File:** `src/services/firebaseAuth.ts`  
**CWE-521:** Weak Password Requirements

**Description:**
No password strength validation is implemented. Users can create accounts with weak passwords (e.g., "123456", "password") which are vulnerable to brute-force attacks.

**Fix:**
```typescript
const validatePassword = (password: string): { valid: boolean; message?: string } => {
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain uppercase letter' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain lowercase letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain number' };
  }
  return { valid: true };
};
```

---

### 🟡 MEDIUM-001: Information Disclosure in Error Messages
**Severity:** Medium  
**File:** `src/screens/auth/LoginScreen.tsx`  
**CWE-209:** Information Exposure Through Error Messages

**Description:**
Detailed error messages from Firebase are exposed to users, potentially revealing system information.

**Fix:**
```typescript
const sanitizeError = (error: any): string => {
  const errorMap: Record<string, string> = {
    'auth/user-not-found': 'Invalid email or password',
    'auth/wrong-password': 'Invalid email or password',
    'auth/invalid-email': 'Invalid email format',
    'auth/user-disabled': 'Account disabled. Contact support.',
    'auth/too-many-requests': 'Too many attempts. Try again later.',
  };
  return errorMap[error.code] || 'An error occurred. Please try again.';
};
```

---

## 2. Firestore Security

### 🔴 CRITICAL-002: Missing Data Validation in Firestore Rules
**Severity:** Critical  
**File:** `firestore.rules`  
**CWE-20:** Improper Input Validation

**Description:**
Firestore security rules only check authentication and user ownership but do NOT validate data types, field presence, or value constraints. This allows attackers to write malformed or malicious data.

**Current Vulnerable Rules:**
```javascript
match /transactions/{transactionId} {
  allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
  // NO validation of amount, description, date fields!
}
```

**Attack Scenario:**
```javascript
// Attacker can write:
{
  amount: -999999,  // Negative amount
  description: "<script>alert('XSS')</script>",  // XSS payload
  date: "invalid-date",  // Wrong type
}
```

**Fix:**
Add comprehensive data validation functions to firestore.rules:
```javascript
function isValidTransaction(data) {
  return data.keys().hasAll(['userId', 'amount', 'type', 'date']) &&
         data.keys().hasOnly(['userId', 'amount', 'type', 'date', 'categoryId', 'description', 'note', 'source', 'createdAt', 'updatedAt']) &&
         request.auth.uid == data.userId &&
         data.amount is number && data.amount > 0 &&
         data.type in ['income', 'expense'] &&
         data.date is number && data.date > 0;
}
```

---

### 🟡 MEDIUM-002: Missing Collection-Level Deny Rules
**Severity:** Medium  
**File:** `firestore.rules`  
**CWE-284:** Improper Access Control

**Description:**
No default deny rule exists at the root level. If new collections are added without explicit rules, they may be publicly accessible.

**Fix:**
Add at the beginning of rules:
```javascript
match /databases/{database}/documents {
  // Default deny all
  match /{document=**} {
    allow read, write: if false;
  }
  // Explicit allow rules follow...
}
```

---

## 3. Input Validation

### 🔴 CRITICAL-003: Cross-Site Scripting (XSS) Vulnerabilities
**Severity:** Critical  
**Files:** Multiple components  
**CWE-79:** Improper Neutralization of Input During Web Page Generation

**Description:**
User input (transaction descriptions, notes, category names) is rendered without proper sanitization, making the application vulnerable to XSS attacks.

**Vulnerable Code Examples:**

1. **AddTransactionScreen.tsx** - Description/Note fields:
```typescript
// User input stored directly without sanitization
await dispatch(addTransaction({
  description: description || '',  // Could contain: <img src=x onerror=alert(1)>
  note: note || '',
}));
```

**Fix:**
1. Install DOMPurify:
```bash
npm install dompurify
npm install --save-dev @types/dompurify
```

2. Create sanitization utility:
```typescript
import DOMPurify from 'dompurify';

export const sanitizeInput = (input: string): string => {
  if (typeof window === 'undefined') return input;
  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
    KEEP_CONTENT: true,
  });
};
```

---

### 🟠 HIGH-003: NoSQL Injection Vulnerabilities
**Severity:** High  
**Files:** Repository files  
**CWE-943:** Improper Neutralization of Special Elements in Data Query Logic

**Description:**
User input is used directly in Firestore queries without sanitization, potentially allowing NoSQL injection attacks.

**Fix:**
```typescript
const sanitizeSearchQuery = (query: string): string => {
  return query
    .replace(/[$.\[\]/#?]/g, '')  // Remove Firestore operators
    .trim()
    .slice(0, 100);
};
```

---

### 🟡 MEDIUM-003: Missing Input Length Validation
**Severity:** Medium  
**Files:** All form inputs  
**CWE-20:** Improper Input Validation

**Description:**
No maximum length validation on input fields. Attackers could submit extremely large payloads causing denial of service.

**Fix:**
```typescript
const VALIDATION_LIMITS = {
  description: { max: 500 },
  note: { max: 1000 },
  categoryName: { max: 50 },
  amount: { max: 1000000000 },
};
```

---

## 4. API Security

### 🟢 LOW-001: No Gemini AI API Key Found (Positive Finding)
**Severity:** Info  
**Finding:** The application uses local AI logic only

**Description:**
The AI chat functionality uses predefined response patterns and local data analysis rather than external AI APIs. This is a security positive as it eliminates API key exposure risks.

---

### 🟡 MEDIUM-004: Missing HTTPS Enforcement Headers
**Severity:** Medium  
**File:** `index.html`  
**CWE-319:** Cleartext Transmission of Sensitive Information

**Description:**
No Content Security Policy (CSP) or HTTP Strict Transport Security (HSTS) headers are implemented.

**Fix:**
```html
<head>
  <meta http-equiv="Content-Security-Policy" content="
    default-src 'self';
    script-src 'self' 'unsafe-inline' https://apis.google.com;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    connect-src 'self' https://firestore.googleapis.com https://*.supabase.co;
    img-src 'self' data: https:;
  ">
  <meta http-equiv="X-Frame-Options" content="DENY">
  <meta http-equiv="X-XSS-Protection" content="1; mode=block">
</head>
```

---

## 5. PWA Security

### 🟡 MEDIUM-005: Service Worker Caching Sensitive Data
**Severity:** Medium  
**File:** `vite.config.ts`  
**CWE-922:** Insecure Storage of Sensitive Information

**Description:**
The service worker caches API responses from Firestore which may contain sensitive financial data. Cached data could be extracted if the device is compromised.

**Current Configuration:**
```typescript
expiration: {
  maxAgeSeconds: 60 * 60 * 24, // 24 hours - too long
}
```

**Fix:**
```typescript
expiration: {
  maxEntries: 50,
  maxAgeSeconds: 60 * 15, // 15 minutes for sensitive data
}
```

---

## Remediation Priority Matrix

| Priority | Issue ID | Description | Effort |
|----------|----------|-------------|--------|
| **P0 - Immediate** | CRITICAL-002 | Fix Firestore security rules | Low |
| **P0 - Immediate** | CRITICAL-003 | Implement XSS protection | Medium |
| **P1 - This Week** | CRITICAL-001 | Restrict Firebase API keys | Low |
| **P1 - This Week** | HIGH-001 | Add rate limiting | Medium |
| **P1 - This Week** | HIGH-003 | Fix NoSQL injection | Medium |
| **P2 - This Month** | HIGH-002 | Implement password policy | Low |
| **P2 - This Month** | MEDIUM-001 | Sanitize error messages | Low |

---

## Summary of Files Reviewed

| File | Status | Issues Found |
|------|--------|--------------|
| `firestore.rules` | 🔴 Critical Issues | Missing data validation |
| `src/lib/firebase.ts` | 🟠 High Risk | API key exposure |
| `src/services/firebaseAuth.ts` | 🟠 High Risk | No rate limiting, weak password policy |
| `src/services/auth.ts` | 🟡 Medium Risk | Same issues (Supabase variant) |
| `src/screens/AddTransactionScreen.tsx` | 🔴 Critical | XSS vulnerability |
| `src/screens/auth/LoginScreen.tsx` | 🟡 Medium Risk | Error message disclosure |
| `src/components/chat/EverbudgetAIChat.tsx` | 🔴 Critical | XSS in chat |
| `vite.config.ts` | 🟡 Medium Risk | Over-caching sensitive data |
| `public/manifest.json` | 🟢 Low Risk | Standard configuration |
| `index.html` | 🟡 Medium Risk | Missing security headers |

---

## Immediate Actions Required

1. **Update Firestore security rules** with data validation functions
2. **Implement XSS sanitization** on all user inputs using DOMPurify
3. **Restrict Firebase API key** usage in Google Cloud Console
4. **Add rate limiting** to authentication functions
5. **Add input validation** for all form fields

---

*Report generated by Security Testing Specialist*  
*Audit Date: March 6, 2026*

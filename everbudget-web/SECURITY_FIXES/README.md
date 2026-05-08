# EverBudget Security Fixes

This directory contains secure implementations of vulnerable components identified during the security audit.

## 📋 Security Audit Summary

| Severity | Count | Status |
|----------|-------|--------|
| 🔴 Critical | 3 | Fix provided |
| 🟠 High | 4 | Fix provided |
| 🟡 Medium | 6 | Fix provided |
| 🟢 Low | 5 | Fix provided |

## 🚀 Quick Implementation Guide

### Step 1: Install Required Dependencies

```bash
npm install dompurify
npm install --save-dev @types/dompurify
```

### Step 2: Deploy Secure Firestore Rules

1. Copy `firestore.secure.rules` to your project root as `firestore.rules`
2. Deploy using Firebase CLI:
   ```bash
   firebase deploy --only firestore:rules
   ```
3. Test rules in Firebase Console Rules Playground

### Step 3: Update HTML Security Headers

Replace `index.html` with `index.secure.html`:
```bash
cp SECURITY_FIXES/index.secure.html index.html
```

### Step 4: Implement Security Utilities

1. Copy `securityUtils.ts` to `src/utils/securityUtils.ts`
2. Update imports in all files that handle user input

### Step 5: Update Authentication Service

Replace `src/services/firebaseAuth.ts` with `firebaseAuth.secure.ts`:
```bash
cp SECURITY_FIXES/firebaseAuth.secure.ts src/services/firebaseAuth.ts
```

### Step 6: Update Transaction Repository

Replace `src/database/firebase/TransactionRepository.ts` with secure version:
```bash
cp SECURITY_FIXES/TransactionRepository.secure.ts src/database/firebase/TransactionRepository.ts
```

### Step 7: Restrict Firebase API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to: APIs & Services > Credentials
3. Find your Firebase API key
4. Click "Edit"
5. Under "Application restrictions":
   - Select "HTTP referrers (web sites)"
   - Add your domain(s):
     - `https://yourdomain.com/*`
     - `https://*.yourdomain.com/*`
6. Under "API restrictions":
   - Select "Restrict key"
   - Enable only required APIs:
     - Firebase Authentication API
     - Cloud Firestore API
     - Firebase Dynamic Links API (if used)

### Step 8: Update Vite Config for Secure Caching

Update `vite.config.ts` service worker caching:

```typescript
runtimeCaching: [
  {
    urlPattern: /^https:\/\/firestore\.googleapis\.com\/.*/i,
    handler: 'NetworkFirst',
    options: {
      cacheName: 'firebase-api-cache',
      expiration: {
        maxEntries: 50,
        maxAgeSeconds: 60 * 15, // 15 minutes only
      },
      cacheableResponse: {
        statuses: [0, 200],
      },
    },
  },
]
```

## 📁 File Descriptions

### `firestore.secure.rules`
Comprehensive Firestore security rules with:
- Default deny-all policy
- Data type validation
- Field whitelist validation (prevents prototype pollution)
- XSS prevention (blocks HTML tags)
- Amount range validation
- String length limits
- Email format validation

### `securityUtils.ts`
Centralized security utilities:
- Input sanitization (XSS prevention)
- HTML sanitization
- Firestore path sanitization
- Email validation
- Password strength validation
- Amount validation
- String length validation
- Rate limiting
- Error message sanitization
- Object sanitization (prototype pollution prevention)

### `firebaseAuth.secure.ts`
Secure authentication service with:
- Rate limiting on all auth endpoints
- Email format validation
- Password strength requirements
- Input sanitization
- Secure error messages
- User input validation

### `TransactionRepository.secure.ts`
Secure transaction repository with:
- Input validation before Firestore operations
- Output sanitization
- Search query sanitization
- Amount validation
- Date range validation
- String length enforcement

### `index.secure.html`
HTML with security headers:
- Content Security Policy (CSP)
- X-Frame-Options
- X-Content-Type-Options
- X-XSS-Protection
- Referrer-Policy
- Permissions-Policy

## 🧪 Testing Security Fixes

### Test Firestore Rules

```javascript
// Test in Firebase Console Rules Playground
// Test 1: Try creating transaction with negative amount (should fail)
{
  userId: "test-user",
  amount: -100,
  type: "expense",
  date: Date.now()
}

// Test 2: Try creating transaction with XSS payload (should fail)
{
  userId: "test-user",
  amount: 100,
  type: "expense",
  date: Date.now(),
  description: "<script>alert('XSS')</script>"
}

// Test 3: Try creating transaction with prototype pollution (should fail)
{
  userId: "test-user",
  amount: 100,
  type: "expense",
  date: Date.now(),
  __proto__: { isAdmin: true }
}
```

### Test XSS Prevention

1. Open the application
2. Try adding a transaction with description: `<img src=x onerror=alert(1)>`
3. The alert should NOT fire
4. The description should display as plain text: `img src=x onerror=alert(1)`

### Test Rate Limiting

1. Try signing in with wrong password 6 times
2. 6th attempt should show: "Too many attempts. Please try again in X seconds."

### Test Password Validation

Try signing up with weak passwords:
- "123" → Should fail (too short)
- "password" → Should fail (no uppercase, no number)
- "Password123" → Should succeed

## ⚠️ Important Notes

### Before Production Deployment

1. **Test thoroughly** in staging environment
2. **Backup your current Firestore rules** before deploying
3. **Verify all CRUD operations** still work correctly
4. **Check browser console** for CSP violations
5. **Test on mobile devices** to ensure PWA works correctly

### Known Limitations

1. **Client-side rate limiting** can be bypassed by determined attackers
   - For production, implement server-side rate limiting using Firebase Functions
   
2. **CSP with 'unsafe-inline'** is required for React
   - Consider implementing nonce-based CSP for stricter security

3. **API key exposure** is inherent to client-side Firebase
   - Restrictions in Google Cloud Console provide defense in depth

### Additional Recommendations

1. **Enable Firebase App Check** to verify app authenticity:
   ```javascript
   import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
   
   const appCheck = initializeAppCheck(app, {
     provider: new ReCaptchaV3Provider('your-recaptcha-site-key'),
     isTokenAutoRefreshEnabled: true
   });
   ```

2. **Implement server-side validation** using Firebase Functions for critical operations

3. **Set up security monitoring**:
   - Enable Firebase Security Rules monitoring
   - Set up alerts for suspicious activity
   - Regularly review Firebase Authentication logs

4. **Keep dependencies updated**:
   ```bash
   npm audit
   npm update
   ```

## 📞 Support

For questions or issues with these security fixes:
1. Review the original security audit report
2. Check Firebase documentation
3. Consult OWASP guidelines

## 📝 Changelog

### Version 1.0 (March 6, 2026)
- Initial security fixes release
- Firestore rules with data validation
- XSS prevention utilities
- Rate limiting implementation
- Security headers configuration

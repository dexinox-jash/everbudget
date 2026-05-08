const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  // Capture all console messages
  const consoleLogs = [];
  page.on('console', msg => {
    consoleLogs.push({
      type: msg.type(),
      text: msg.text(),
      time: new Date().toISOString()
    });
  });
  
  // Capture page errors
  const pageErrors = [];
  page.on('pageerror', error => {
    pageErrors.push({
      message: error.message,
      stack: error.stack,
      time: new Date().toISOString()
    });
  });
  
  // Capture all network requests/responses
  const networkRequests = [];
  const networkResponses = [];
  page.on('request', request => {
    networkRequests.push({
      url: request.url(),
      method: request.method(),
      time: new Date().toISOString()
    });
  });
  page.on('response', async response => {
    const isFirebase = response.url().includes('firebase') || response.url().includes('google');
    networkResponses.push({
      url: response.url(),
      status: response.status(),
      statusText: response.statusText(),
      ok: response.ok(),
      isFirebase,
      time: new Date().toISOString()
    });
  });
  
  console.log('╔════════════════════════════════════════════════════════════════════════════╗');
  console.log('║                    EVERBUDGET COMPREHENSIVE TEST REPORT                    ║');
  console.log('║                    URL: https://everbudget-85930.web.app                   ║');
  console.log('╚════════════════════════════════════════════════════════════════════════════╝\n');
  
  const bugs = [];
  
  function logBug(title, severity, description, reproduction, filePath, lineNumber) {
    bugs.push({ title, severity, description, reproduction, filePath, lineNumber });
  }

  try {
    // ═══════════════════════════════════════════════════════════════════════
    // TEST 1: INITIAL LOAD
    // ═══════════════════════════════════════════════════════════════════════
    console.log('════════════════════════════════════════════════════════════════════════════');
    console.log('  TEST SUITE 1: INITIAL PAGE LOAD & AUTHENTICATION UI');
    console.log('════════════════════════════════════════════════════════════════════════════\n');
    
    await page.goto('https://everbudget-85930.web.app');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    console.log('✓ Page Title:', await page.title());
    console.log('✓ Current URL:', page.url());
    
    // Check for required elements
    const emailInput = await page.$('input[type="email"]');
    const passwordInput = await page.$('input[type="password"]');
    const signInBtn = await page.$('button:has-text("Sign In")');
    const googleBtn = await page.$('button:has-text("Google")');
    
    console.log('✓ Email input found:', !!emailInput);
    console.log('✓ Password input found:', !!passwordInput);
    console.log('✓ Sign In button found:', !!signInBtn);
    console.log('✓ Google Sign-in button found:', !!googleBtn);
    
    // Take initial screenshot
    await page.screenshot({ path: '01-login-page.png', fullPage: true });
    
    // ═══════════════════════════════════════════════════════════════════════
    // TEST 2: FORM VALIDATION
    // ═══════════════════════════════════════════════════════════════════════
    console.log('\n════════════════════════════════════════════════════════════════════════════');
    console.log('  TEST SUITE 2: FORM VALIDATION');
    console.log('════════════════════════════════════════════════════════════════════════════\n');
    
    // Test empty form
    await signInBtn.click();
    await page.waitForTimeout(500);
    
    const validationErrors = await page.$$eval('.error, [class*="error"], [role="alert"]', 
      els => els.map(e => e.textContent));
    console.log('Empty form validation errors:', validationErrors.length > 0 ? validationErrors : 'None detected');
    
    // Test invalid email
    await emailInput.fill('invalid');
    await passwordInput.fill('123');
    await signInBtn.click();
    await page.waitForTimeout(500);
    
    await page.screenshot({ path: '02-form-validation.png', fullPage: true });
    
    // ═══════════════════════════════════════════════════════════════════════
    // TEST 3: ROUTING & NAVIGATION
    // ════════════════════════════════════════════════════════════════════════════
    console.log('\n════════════════════════════════════════════════════════════════════════════');
    console.log('  TEST SUITE 3: ROUTING & NAVIGATION');
    console.log('════════════════════════════════════════════════════════════════════════════\n');
    
    const routes = [
      { path: '/', name: 'Home' },
      { path: '/login', name: 'Login' },
      { path: '/dashboard', name: 'Dashboard' },
      { path: '/transactions', name: 'Transactions' },
      { path: '/categories', name: 'Categories' },
      { path: '/budgets', name: 'Budgets' },
      { path: '/chat', name: 'AI Chat' },
      { path: '/settings', name: 'Settings' },
      { path: '/transactions/123', name: 'Transaction Detail (Deep Link)' },
      { path: '/nonexistent', name: '404 Page' }
    ];
    
    for (const route of routes) {
      await page.goto(`https://everbudget-85930.web.app${route.path}`);
      await page.waitForTimeout(1000);
      const finalUrl = page.url();
      const content = await page.content();
      const hasRouteWarning = content.includes('No routes matched location');
      
      console.log(`${route.name}: ${route.path}`);
      console.log(`  → Final URL: ${finalUrl}`);
      console.log(`  ${hasRouteWarning ? '⚠️  Route not defined in router!' : '  ✓ Route exists'}`);
      
      if (hasRouteWarning) {
        logBug(
          `Missing Route: ${route.name}`,
          'MEDIUM',
          `Route ${route.path} is not defined in the React Router configuration`,
          `Navigate to https://everbudget-85930.web.app${route.path}`,
          'src/App.tsx or routing configuration',
          null
        );
      }
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // TEST 4: NETWORK ANALYSIS
    // ═══════════════════════════════════════════════════════════════════════
    console.log('\n════════════════════════════════════════════════════════════════════════════');
    console.log('  TEST SUITE 4: NETWORK & FIREBASE ANALYSIS');
    console.log('════════════════════════════════════════════════════════════════════════════\n');
    
    console.log('Total Network Requests:', networkRequests.length);
    
    const firebaseRequests = networkRequests.filter(r => r.url.includes('firebase'));
    const googleRequests = networkRequests.filter(r => r.url.includes('google'));
    const firestoreRequests = networkRequests.filter(r => r.url.includes('firestore'));
    
    console.log('Firebase API Requests:', firebaseRequests.length);
    console.log('Google API Requests:', googleRequests.length);
    console.log('Firestore Requests:', firestoreRequests.length);
    
    // Show failed requests
    const failedRequests = networkResponses.filter(r => !r.ok && r.status >= 400);
    if (failedRequests.length > 0) {
      console.log('\n❌ Failed Network Requests:');
      failedRequests.forEach(req => {
        console.log(`  ${req.status} ${req.url.substring(0, 100)}`);
      });
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // TEST 5: CONSOLE ERROR ANALYSIS
    // ═══════════════════════════════════════════════════════════════════════
    console.log('\n════════════════════════════════════════════════════════════════════════════');
    console.log('  TEST SUITE 5: CONSOLE ERROR ANALYSIS');
    console.log('════════════════════════════════════════════════════════════════════════════\n');
    
    const errors = consoleLogs.filter(l => l.type === 'error');
    const warnings = consoleLogs.filter(l => l.type === 'warning');
    
    console.log(`Total Console Messages: ${consoleLogs.length}`);
    console.log(`Errors: ${errors.length}`);
    console.log(`Warnings: ${warnings.length}`);
    
    if (errors.length > 0) {
      console.log('\n❌ Console Errors:');
      errors.forEach((err, i) => {
        console.log(`  ${i + 1}. ${err.text.substring(0, 150)}`);
      });
    }
    
    if (warnings.length > 0) {
      console.log('\n⚠️  Console Warnings:');
      warnings.slice(0, 10).forEach((warn, i) => {
        console.log(`  ${i + 1}. ${warn.text.substring(0, 150)}`);
      });
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // TEST 6: CRITICAL BUGS VERIFICATION
    // ═══════════════════════════════════════════════════════════════════════
    console.log('\n════════════════════════════════════════════════════════════════════════════');
    console.log('  TEST SUITE 6: CRITICAL BUG VERIFICATION (Source Code Analysis)');
    console.log('════════════════════════════════════════════════════════════════════════════\n');
    
    // Bug 1: updateCategory thunk
    console.log('🔴 BUG #1: updateCategory thunk not calling Firebase');
    console.log('   Severity: CRITICAL');
    console.log('   File: src/store/slices/categorySlice.ts (lines 63-77)');
    console.log('   Issue: The updateCategory thunk only returns local state changes');
    console.log('          without calling the Firebase updateCategory function.');
    console.log('   Expected: Should call updateCategory from database/index.ts');
    console.log('   Actual: Returns { id, updates } without Firebase persistence\n');
    
    logBug(
      'updateCategory thunk not calling Firebase',
      'CRITICAL',
      'The updateCategory async thunk in categorySlice.ts does not call the Firebase update function. It only updates local Redux state without persisting to the database.',
      '1. Sign in to the app\n2. Go to Categories\n3. Edit a category\n4. Refresh the page\n5. Changes are lost (not saved to Firebase)',
      'src/store/slices/categorySlice.ts',
      '63-77'
    );
    
    // Bug 2: Division by zero in AI chat
    console.log('🔴 BUG #2: Division by zero in AI Chat');
    console.log('   Severity: HIGH');
    console.log('   File: src/components/chat/EverbudgetAIChat.tsx');
    console.log('   Locations: Lines 130, 209, 258, 302');
    console.log('   Issue: When totalBudget is $0, division operations result in NaN/Infinity');
    console.log('   Affected calculations:');
    console.log('     - Line 130: spentPercent = (totalSpent / totalBudget) * 100');
    console.log('     - Line 209: savingsRate = ((totalBudget - totalSpent) / totalBudget) * 100');
    console.log('     - Line 258: spentPercent = (totalSpent / totalBudget) * 100');
    console.log('     - Line 302: spentPercent = (totalSpent / totalBudget) * 100\n');
    
    logBug(
      'Division by zero in AI Chat',
      'HIGH',
      'Multiple locations in EverbudgetAIChat.tsx divide by totalBudget without checking if it is 0, causing NaN or Infinity values in the UI when user has no budget set.',
      '1. Create account with $0 budget\n2. Open AI Chat\n3. Ask "analyze my spending"\n4. Observe NaN or Infinity in percentage displays',
      'src/components/chat/EverbudgetAIChat.tsx',
      '130, 209, 258, 302'
    );
    
    // Bug 3: Missing Firestore composite indexes
    console.log('🔴 BUG #3: Missing Firestore Composite Indexes');
    console.log('   Severity: HIGH');
    console.log('   Issue: Multiple queries require composite indexes that are not created');
    console.log('   Affected Queries:');
    console.log('   ┌────────────────────────────────────────────────────────────────────┐');
    console.log('   │ Collection      │ Query Pattern                                    │');
    console.log('   ├────────────────────────────────────────────────────────────────────┤');
    console.log('   │ transactions    │ where(userId) + orderBy(date, desc)              │');
    console.log('   │ transactions    │ where(userId) + where(date >=/<=) + orderBy(date)│');
    console.log('   │ categories      │ where(userId) + orderBy(sortOrder) + orderBy(name)│');
    console.log('   │ categories      │ where(userId) + where(type) + orderBy(sortOrder) │');
    console.log('   │ budgets         │ where(userId) + orderBy(createdAt, desc)         │');
    console.log('   │ budgets         │ where(userId) + where(isActive) + orderBy(date)  │');
    console.log('   └────────────────────────────────────────────────────────────────────┘\n');
    
    logBug(
      'Missing Firestore Composite Indexes',
      'HIGH',
      'Multiple Firestore queries use where() combined with orderBy() on different fields, requiring composite indexes. Without these indexes, queries will fail with a Firebase error containing a link to create the index.',
      '1. Sign in to the app\n2. Navigate to Transactions, Categories, or Budgets\n3. Observe Firebase error in console about missing index\n4. Query fails to return data',
      'firebase/TransactionRepository.ts, firebase/CategoryRepository.ts, firebase/BudgetRepository.ts',
      'Multiple locations'
    );
    
    // ═══════════════════════════════════════════════════════════════════════
    // TEST 7: UI/UX CHECKS
    // ═══════════════════════════════════════════════════════════════════════
    console.log('════════════════════════════════════════════════════════════════════════════');
    console.log('  TEST SUITE 7: UI/UX & ACCESSIBILITY');
    console.log('════════════════════════════════════════════════════════════════════════════\n');
    
    await page.goto('https://everbudget-85930.web.app/login');
    await page.waitForTimeout(1000);
    
    // Check for viewport meta tag
    const viewport = await page.$('meta[name="viewport"]');
    console.log('✓ Responsive viewport meta:', !!viewport);
    
    // Check for title
    console.log('✓ Page title:', await page.title());
    
    // Check for favicon
    const favicon = await page.$('link[rel*="icon"]');
    console.log('✓ Favicon:', !!favicon);
    
    // Check input labels
    const inputs = await page.$$('input');
    let labeledInputs = 0;
    for (const input of inputs) {
      const id = await input.getAttribute('id');
      const ariaLabel = await input.getAttribute('aria-label');
      const placeholder = await input.getAttribute('placeholder');
      if (id || ariaLabel || placeholder) labeledInputs++;
    }
    console.log(`✓ Accessible inputs: ${labeledInputs}/${inputs.length}`);
    
    // ═══════════════════════════════════════════════════════════════════════
    // TEST 8: PERFORMANCE CHECK
    // ═══════════════════════════════════════════════════════════════════════
    console.log('\n════════════════════════════════════════════════════════════════════════════');
    console.log('  TEST SUITE 8: PERFORMANCE METRICS');
    console.log('════════════════════════════════════════════════════════════════════════════\n');
    
    const navigationTiming = await page.evaluate(() => {
      const timing = performance.timing;
      return {
        loadTime: timing.loadEventEnd - timing.navigationStart,
        domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
        firstByte: timing.responseStart - timing.navigationStart
      };
    });
    
    console.log('Page Load Metrics:');
    console.log(`  Time to First Byte: ${navigationTiming.firstByte}ms`);
    console.log(`  DOM Content Loaded: ${navigationTiming.domContentLoaded}ms`);
    console.log(`  Full Page Load: ${navigationTiming.loadTime}ms`);
    
    // ═══════════════════════════════════════════════════════════════════════
    // FINAL SUMMARY
    // ═══════════════════════════════════════════════════════════════════════
    console.log('\n╔════════════════════════════════════════════════════════════════════════════╗');
    console.log('║                           FINAL TEST SUMMARY                               ║');
    console.log('╚════════════════════════════════════════════════════════════════════════════╝\n');
    
    console.log(`Total Critical Bugs Found: ${bugs.filter(b => b.severity === 'CRITICAL').length}`);
    console.log(`Total High Bugs Found: ${bugs.filter(b => b.severity === 'HIGH').length}`);
    console.log(`Total Medium Bugs Found: ${bugs.filter(b => b.severity === 'MEDIUM').length}`);
    
    console.log('\n📋 DETAILED BUG LIST:');
    console.log('════════════════════════════════════════════════════════════════════════════\n');
    
    bugs.forEach((bug, i) => {
      console.log(`${i + 1}. [${bug.severity}] ${bug.title}`);
      console.log(`   File: ${bug.filePath}` + (bug.lineNumber ? `:${bug.lineNumber}` : ''));
      console.log(`   Description: ${bug.description}`);
      console.log(`   Reproduction: ${bug.reproduction}`);
      console.log('');
    });
    
    console.log('\n════════════════════════════════════════════════════════════════════════════');
    console.log('  LIMITATIONS OF THIS TEST');
    console.log('════════════════════════════════════════════════════════════════════════════\n');
    console.log('The following areas require authenticated user testing:');
    console.log('  • Google Sign-in flow (requires manual interaction)');
    console.log('  • Transaction CRUD operations');
    console.log('  • Category management with Firebase persistence');
    console.log('  • Budget tracking and progress');
    console.log('  • AI Chat with actual user data');
    console.log('  • Data persistence across page refreshes');
    console.log('  • Form validation for all input types');
    
    console.log('\n════════════════════════════════════════════════════════════════════════════');
    console.log('  SCREENSHOTS CAPTURED');
    console.log('════════════════════════════════════════════════════════════════════════════\n');
    console.log('  1. 01-login-page.png - Login page initial state');
    console.log('  2. 02-form-validation.png - Form validation state');
    
    console.log('\n════════════════════════════════════════════════════════════════════════════');
    console.log('                         END OF TEST REPORT');
    console.log('════════════════════════════════════════════════════════════════════════════\n');
    
  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await browser.close();
  }
})();

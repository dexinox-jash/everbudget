const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  // Capture console logs
  const consoleLogs = [];
  page.on('console', msg => {
    consoleLogs.push({
      type: msg.type(),
      text: msg.text(),
      location: msg.location()
    });
  });
  
  // Capture network errors
  const networkErrors = [];
  page.on('response', async response => {
    if (!response.ok() && response.url().includes('firebase')) {
      networkErrors.push({
        url: response.url(),
        status: response.status(),
        statusText: response.statusText()
      });
    }
  });
  
  try {
    console.log('=== EVERBUDGET FUNCTIONAL TEST REPORT ===\n');
    
    // Navigate to app
    console.log('1. NAVIGATION TEST');
    console.log('------------------');
    await page.goto('https://everbudget-85930.web.app');
    await page.waitForLoadState('networkidle');
    console.log('✓ Page loads successfully');
    console.log('  Title:', await page.title());
    console.log('  URL:', page.url());
    
    // Get page content
    const content = await page.content();
    console.log('  Content length:', content.length);
    
    // Check for main elements
    const hasSignIn = content.includes('Sign in') || content.includes('signin') || content.includes('login');
    const hasGoogle = content.includes('Google') || content.includes('google');
    console.log('  Has sign-in button:', hasSignIn);
    console.log('  Has Google sign-in:', hasGoogle);
    
    // Wait a bit for any lazy loading
    await page.waitForTimeout(3000);
    
    // Check for console errors
    console.log('\n2. CONSOLE ERRORS');
    console.log('------------------');
    const errors = consoleLogs.filter(log => log.type === 'error');
    if (errors.length === 0) {
      console.log('✓ No console errors detected');
    } else {
      console.log('✗ Console errors found:', errors.length);
      errors.forEach(err => console.log('  -', err.text.substring(0, 200)));
    }
    
    // Check for Firebase errors
    console.log('\n3. FIREBASE NETWORK ERRORS');
    console.log('---------------------------');
    if (networkErrors.length === 0) {
      console.log('✓ No Firebase network errors');
    } else {
      console.log('✗ Firebase errors found:', networkErrors.length);
      networkErrors.forEach(err => console.log('  -', err.url.substring(0, 100), err.status));
    }
    
    // Take screenshot of initial page
    await page.screenshot({ path: 'screenshot-landing.png', fullPage: true });
    console.log('\n4. SCREENSHOT');
    console.log('--------------');
    console.log('✓ Landing page screenshot saved as screenshot-landing.png');
    
    // Look for sign-in button and try to click it
    console.log('\n5. AUTHENTICATION UI TEST');
    console.log('--------------------------');
    
    // Try to find Google sign-in button
    const signInButton = await page.$('button:has-text("Sign in")') 
      || await page.$('button:has-text("Google")')
      || await page.$('[class*="google"]')
      || await page.$('[class*="signin"]')
      || await page.$('button');
      
    if (signInButton) {
      const buttonText = await signInButton.textContent();
      console.log('Found button:', buttonText?.substring(0, 100));
    } else {
      console.log('No sign-in button found');
    }
    
    // Get all buttons on the page
    const buttons = await page.$$('button');
    console.log('Total buttons found:', buttons.length);
    for (let i = 0; i < Math.min(buttons.length, 5); i++) {
      const text = await buttons[i].textContent();
      console.log(`  Button ${i + 1}:`, text?.substring(0, 50));
    }
    
    console.log('\n=== END OF TEST ===');
    
  } catch (error) {
    console.error('Test failed with error:', error.message);
    console.error(error.stack);
  } finally {
    await browser.close();
  }
})();

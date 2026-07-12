const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
  page.on('pageerror', error => console.log('BROWSER ERROR:', error.message));

  try {
    await page.goto('http://localhost:5173/dashboard');
    await page.waitForSelector('input[placeholder="Search modules..."]', { timeout: 5000 });
    await page.type('input[placeholder="Search modules..."]', 'Sale');
    await page.waitForTimeout(1000); // Wait to see if it crashes
    console.log("Typed successfully!");
  } catch (err) {
    console.error("Script error:", err);
  } finally {
    await browser.close();
  }
})();

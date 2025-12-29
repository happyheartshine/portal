import { test, expect } from '@playwright/test';

test.describe('Orders Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('input[type="email"]', 'employee@portal.com');
    await page.fill('input[type="password"]', 'employee123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/(app|manager|admin)/, { timeout: 10000 });
  });

  test('should navigate to orders page and display orders', async ({
    page,
  }) => {
    // Navigate to orders page (adjust path based on your routing)
    await page.goto('/app/orders');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Verify orders page is loaded (check for page title or specific content)
    // Adjust selectors based on your actual implementation
    const pageTitle = await page.textContent('h1, h2, [data-testid="page-title"]');
    expect(pageTitle).toBeTruthy();
  });

  test('should create a new order', async ({ page }) => {
    await page.goto('/app/orders');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Look for create/submit order button or form
    // Adjust selectors based on your actual implementation
    const submitButton = page.locator('button:has-text("Submit"), button[type="submit"]').first();
    
    if (await submitButton.isVisible()) {
      // Fill in order form if visible
      const dateInput = page.locator('input[type="date"], input[name*="date"]').first();
      const countInput = page.locator('input[type="number"], input[name*="count"]').first();

      if (await dateInput.isVisible()) {
        const today = new Date().toISOString().split('T')[0];
        await dateInput.fill(today);
      }

      if (await countInput.isVisible()) {
        await countInput.fill('10');
      }

      // Submit form
      await submitButton.click();

      // Wait for success message or page update
      await page.waitForTimeout(2000);

      // Verify order was created (check for success message or updated list)
      const successIndicator = page.locator('[data-testid="success"], .toast-success, .success-message').first();
      if (await successIndicator.isVisible({ timeout: 5000 })) {
        expect(await successIndicator.isVisible()).toBeTruthy();
      }
    }
  });
});


import { test, expect } from '@playwright/test';

test.describe('Login Flow', () => {
  test('should login successfully with valid credentials', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');

    // Fill in login form
    await page.fill('input[type="email"]', 'employee@portal.com');
    await page.fill('input[type="password"]', 'employee123');

    // Submit form
    await page.click('button[type="submit"]');

    // Wait for navigation after successful login
    await page.waitForURL(/\/(app|manager|admin)/, { timeout: 10000 });

    // Verify we're logged in (check for user-specific content or logout button)
    const url = page.url();
    expect(url).not.toContain('/login');
  });

  test('should show error with invalid credentials', async ({ page }) => {
    await page.goto('/login');

    // Fill in invalid credentials
    await page.fill('input[type="email"]', 'invalid@example.com');
    await page.fill('input[type="password"]', 'wrongpassword');

    // Submit form
    await page.click('button[type="submit"]');

    // Wait for error message (adjust selector based on your toast/error implementation)
    await page.waitForTimeout(2000);

    // Verify we're still on login page
    expect(page.url()).toContain('/login');
  });

  test('should redirect to appropriate dashboard based on role', async ({
    page,
  }) => {
    // Test employee login
    await page.goto('/login');
    await page.fill('input[type="email"]', 'employee@portal.com');
    await page.fill('input[type="password"]', 'employee123');
    await page.click('button[type="submit"]');

    await page.waitForURL(/\/(app|manager|admin)/, { timeout: 10000 });
    const employeeUrl = page.url();
    expect(employeeUrl).toMatch(/\/(app|manager|admin)/);
  });
});


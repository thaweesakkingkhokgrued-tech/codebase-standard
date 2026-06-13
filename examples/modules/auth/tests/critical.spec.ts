import { test, expect } from '@playwright/test';

// Critical path tests — SA-authored
// playwright_context: existing (ต้องมี app วิ่งอยู่ก่อน run)

test.describe('Auth — Critical Path', () => {

  test('login ด้วย valid credentials → redirect ไป dashboard', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name=email]', 'test@example.com');
    await page.fill('[name=password]', 'TestPassword123!');
    await page.click('[type=submit]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('login ด้วย invalid password → แสดง error ทั่วไป (ไม่เปิดเผย email status)', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name=email]', 'test@example.com');
    await page.fill('[name=password]', 'wrongpassword');
    await page.click('[type=submit]');
    await expect(page.locator('.error-message')).toContainText('Invalid credentials');
    await expect(page).toHaveURL('/login');
  });

  test('token หมดอายุ → redirect ไป login', async ({ page }) => {
    // ใช้ expired token ที่ตั้งไว้ใน test environment
    await page.evaluate(() => {
      localStorage.setItem('accessToken', 'expired.test.token');
    });
    await page.goto('/dashboard');
    await expect(page).toHaveURL('/login');
  });

  test('logout → clear token → redirect ไป login', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name=email]', 'test@example.com');
    await page.fill('[name=password]', 'TestPassword123!');
    await page.click('[type=submit]');
    await expect(page).toHaveURL('/dashboard');

    await page.click('[data-testid=logout-button]');
    await expect(page).toHaveURL('/login');

    // verify token ถูก clear
    const token = await page.evaluate(() => localStorage.getItem('accessToken'));
    expect(token).toBeNull();
  });

});

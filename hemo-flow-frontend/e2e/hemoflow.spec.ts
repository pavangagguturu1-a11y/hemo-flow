import { expect, test } from '@playwright/test';

test.describe('HEMO-FLOW End-to-End Clinical Journeys', () => {
  test('Full Donor Journey: Gateway -> Register -> Profile -> History -> Schedule -> Logout', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page.getByText(/Welcome back, Vishal/i)).toHaveCount(0);
    await expect(page.getByText('PLEASE SELECT PORTAL TO ENTER')).toBeVisible();
    await expect(page.getByTestId('status-clinical-os')).toContainText('CLINICAL OS READY');
    await expect(page.getByTestId('blood-cell-flow')).toHaveAttribute('data-direction', 'left');

    // Click Donor Portal -> triggers 1.2s heart-chamber routing animation
    await page.getByRole('button', { name: /Donor Portal/i }).click();
    await expect(page.getByTestId('chamber-routing-overlay')).toBeVisible();
    await page.waitForURL('**/donor/login', { timeout: 5000 });
    await expect(page.getByTestId('blood-cell-flow')).toHaveAttribute('data-direction', 'left');

    // Register a new donor account
    const uniqueEmail = `e2e.donor.${Date.now()}@hemoflow.org`;
    await page.getByRole('button', { name: /Register New Donor Account/i }).click();
    await page.getByLabel(/Full Legal Name/i).fill('Taylor Reed');
    await page.getByLabel(/Email Address/i).fill(uniqueEmail);
    await page.getByLabel(/Password/i).fill('DonorPass@2026');
    await page.getByLabel(/ABO \/ Rh Blood Group/i).selectOption('O-');
    await page.getByRole('button', { name: /Register & Enter Portal/i }).click();

    await page.waitForURL('**/donor/profile', { timeout: 10000 });
    await expect(page.getByRole('heading', { name: 'Taylor Reed' })).toBeVisible();
    await expect(page.getByTestId('blood-cell-flow')).toHaveAttribute('data-direction', 'right');

    // Navigate to History
    await page.getByRole('link', { name: /Donation History/i }).click();
    await page.waitForURL('**/donor/history');
    await expect(page.getByTestId('blood-cell-flow')).toHaveAttribute('data-direction', 'up');
    await expect(page.getByText('Donation Records')).toBeVisible();

    // Navigate to Schedule and book appointment
    await page.getByRole('link', { name: /Schedule Donation/i }).click();
    await page.waitForURL('**/donor/schedule');
    await expect(page.getByTestId('blood-cell-flow')).toHaveAttribute(
      'data-direction',
      'diagonal-up-right'
    );
    await page.getByRole('button', { name: /Confirm Donation Appointment/i }).click();
    await expect(page.getByTestId('appointment-confirmation')).toContainText(
      'Chennai Central Hematology Hub'
    );

    // Secure Logout
    await page.getByRole('button', { name: /Secure Logout/i }).click();
    await page.waitForURL('**/donor/logout');
    await expect(page.getByText(/SESSION TERMINATED \/\/ SECURE LOGOUT/i)).toBeVisible();
    await expect(page.getByTestId('blood-cell-flow')).toHaveAttribute('data-direction', 'left');
  });

  test('Full Doctor Journey: Gateway -> Login -> Overview -> Inventory -> Logout', async ({
    page,
  }) => {
    await page.goto('/');

    await page.getByRole('button', { name: /Doctor Portal/i }).click();
    await expect(page.getByTestId('chamber-routing-overlay')).toBeVisible();
    await page.waitForURL('**/doctor/login', { timeout: 5000 });
    await expect(page.getByTestId('blood-cell-flow')).toHaveAttribute('data-direction', 'left');

    await page.getByLabel(/Physician Email/i).fill('malla.pramod@hemoflow.org');
    await page.getByLabel(/Authorization Key \/ Password/i).fill('Doctor@2026');
    await page.getByRole('button', { name: /Authorize & Enter Command Hub/i }).click();

    await page.waitForURL('**/doctor/overview', { timeout: 10000 });
    await expect(page.getByText('Clinical Command Overview Hub')).toBeVisible();
    await expect(page.getByTestId('blood-cell-flow')).toHaveAttribute('data-direction', 'right');

    // Navigate to Inventory and confirm O- increased reserve (2500 mL STABLE) and 1800 mL threshold
    await page.getByRole('link', { name: /Blood Inventory/i }).click();
    await page.waitForURL('**/doctor/inventory');
    await expect(page.getByTestId('blood-cell-flow')).toHaveAttribute('data-direction', 'up');
    await expect(page.getByText(/0 Group\(s\) < 1800 mL/i)).toBeVisible();
    const oNegCard = page.getByTestId('inventory-card-O-');
    await expect(oNegCard).toContainText('2500 mL');
    await expect(oNegCard).toContainText('STABLE');

    // Confirm seeded donor Vishal has 4 donations in Donor Registry
    await page.getByRole('link', { name: /Donor Registry/i }).click();
    await page.waitForURL('**/doctor/donors');
    const vishalRow = page.locator('tr', { hasText: 'Vishal' });
    await expect(vishalRow).toContainText('vishal@hemoflow.org');
    await expect(vishalRow).toContainText('4');

    // Secure Logout
    await page.getByRole('button', { name: /Secure Logout/i }).click();
    await page.waitForURL('**/doctor/logout');
    await expect(page.getByText(/SESSION TERMINATED \/\/ SECURE CLINICAL LOGOUT/i)).toBeVisible();
    await expect(page.getByTestId('blood-cell-flow')).toHaveAttribute('data-direction', 'left');
  });
});

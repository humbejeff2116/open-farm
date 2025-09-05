/* eslint-disable @typescript-eslint/no-explicit-any */
import { test, expect } from "@playwright/test";

test.describe("Invite Code Detail", () => {
    test.beforeEach(async ({ page }: {page: any}) => {
        // Navigate to list and ensure at least one code exists
        await page.goto("/dashboard/invite-codes");
        await expect(page.getByText(/Invite Codes/i)).toBeVisible();

        // Go to first invite code detail
        await page.locator("tbody tr td button:has-text('View')").first().click();
        await expect(page.getByText(/Invite Code Details/i)).toBeVisible();
    });

    test("displays invite code details", async ({ page }: {page: any}) => {
        await expect(page.getByText(/Code:/i)).toBeVisible();
        await expect(page.getByText(/Team:/i)).toBeVisible();
        await expect(page.getByText(/Role:/i)).toBeVisible();
        await expect(page.getByText(/Uses:/i)).toBeVisible();
    });

    test("can copy invite code from detail page", async ({ page }: {page: any}) => {
        const writeText = await page.evaluateHandle(() => {
        (navigator as any).clipboard = { writeText: (text: string) => (window as any).__lastCopy = text };
        return true;
        });

        const codeText = await page.locator("p:has-text('Code:')").textContent();
        await page.getByRole("button", { name: /copy/i }).click();

        // Verify copied value matches code
        const copied = await page.evaluate(() => (window as any).__lastCopy);
        expect(codeText?.includes(copied)).toBeTruthy();
    });

    test("can soft delete and restore invite code", async ({ page }: {page: any}) => {
        const deleteBtn = page.getByRole("button", { name: "Delete" });
        await deleteBtn.click();

        // Should redirect back to list after delete
        await expect(page).toHaveURL(/\/dashboard\/invite-codes$/);

        // Navigate again to detail (using first row)
        await page.locator("tbody tr td button:has-text('View')").first().click();

        // Should show Restore instead of Delete
        await expect(page.getByRole("button", { name: "Restore" })).toBeVisible();

        // Restore it
        await page.getByRole("button", { name: "Restore" }).click();
        await expect(page).toHaveURL(/\/dashboard\/invite-codes$/);
    });

    test("can navigate back from detail", async ({ page }: {page: any}) => {
        await page.getByRole("button", { name: "Back" }).click();
        await expect(page).toHaveURL(/\/dashboard\/invite-codes$/);
    });
});

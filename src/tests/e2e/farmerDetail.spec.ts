/* eslint-disable @typescript-eslint/no-explicit-any */
import { test, expect } from "@playwright/test";

test.describe("Farmer Detail Page", () => {
    test.beforeEach(async ({ page }: {page: any}) => {
        await page.goto("/dashboard/farmers");
        await expect(page.getByText(/Farmers/i)).toBeVisible();

        // Go to first farmer detail
        await page.locator("tbody tr td button:has-text('View')").first().click();
        await expect(page.getByText(/Farmer Details/i)).toBeVisible();
    });

    test("renders farmer details", async ({ page }: {page: any}) => {
        await expect(page.getByText(/Name:/i)).toBeVisible();
        await expect(page.getByText(/Location:/i)).toBeVisible();
        await expect(page.getByText(/Crops:/i)).toBeVisible();
    });

    test("can soft delete and restore farmer", async ({ page }: {page: any}) => {
        const deleteBtn = page.getByRole("button", { name: "Delete" });
        await deleteBtn.click();

        // Back to farmers list
        await expect(page).toHaveURL(/\/dashboard\/farmers$/);

        // Enter detail again
        await page.locator("tbody tr td button:has-text('View')").first().click();
        await expect(page.getByRole("button", { name: "Restore" })).toBeVisible();

        // Restore
        await page.getByRole("button", { name: "Restore" }).click();
        await expect(page).toHaveURL(/\/dashboard\/farmers$/);
    });

    test("can navigate back from detail", async ({ page }: {page: any}) => {
        await page.getByRole("button", { name: "Back" }).click();
        await expect(page).toHaveURL(/\/dashboard\/farmers$/);
    });
});

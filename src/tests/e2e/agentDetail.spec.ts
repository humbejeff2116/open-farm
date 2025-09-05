/* eslint-disable @typescript-eslint/no-explicit-any */
import { test, expect } from "@playwright/test";

test.describe("Agent Detail Page", () => {
    test.beforeEach(async ({ page }: {page: any}) => {
        await page.goto("/dashboard/agents");
        await expect(page.getByText(/Agents/i)).toBeVisible();

        // Go to first agent detail
        await page.locator("tbody tr td button:has-text('View')").first().click();
        await expect(page.getByText(/Agent Details/i)).toBeVisible();
    });

    test("renders agent details", async ({ page }: {page: any}) => {
        await expect(page.getByText(/Name:/i)).toBeVisible();
        await expect(page.getByText(/Team:/i)).toBeVisible();
        await expect(page.getByText(/Active:/i)).toBeVisible();
    });

    test("can soft delete and restore agent", async ({ page }: {page: any}) => {
        const deleteBtn = page.getByRole("button", { name: "Delete" });
        await deleteBtn.click();

        // Back to agents list
        await expect(page).toHaveURL(/\/dashboard\/agents$/);

        // Enter detail again
        await page.locator("tbody tr td button:has-text('View')").first().click();
        await expect(page.getByRole("button", { name: "Restore" })).toBeVisible();

        // Restore
        await page.getByRole("button", { name: "Restore" }).click();
        await expect(page).toHaveURL(/\/dashboard\/agents$/);
    });

    test("can navigate back from detail", async ({ page }: {page: any}) => {
        await page.getByRole("button", { name: "Back" }).click();
        await expect(page).toHaveURL(/\/dashboard\/agents$/);
    });
});

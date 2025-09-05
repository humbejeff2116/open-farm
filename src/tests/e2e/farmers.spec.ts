/* eslint-disable @typescript-eslint/no-explicit-any */
import { test, expect } from "@playwright/test";

test.describe("Farmers Dashboard", () => {
    test("renders farmers list", async ({ page }: {page: any}) => {
        await page.goto("/dashboard/farmers");
        await expect(page.getByText("Alice")).toBeVisible();
    });

    test("can soft delete and restore a farmer", async ({ page }: {page: any}) => {
        await page.goto("/dashboard/farmers");

        const deleteBtn = page.getByRole("button", { name: "Delete" }).first();
        await deleteBtn.click();

        // Confirm deleted (row dimmed/struck-through)
        const farmerRow = page.locator("tbody tr").first();
        await expect(farmerRow).toHaveClass(/line-through/);

        // Restore farmer
        const restoreBtn = page.getByRole("button", { name: "Restore" }).first();
        await restoreBtn.click();

        // Row no longer line-through
        await expect(farmerRow).not.toHaveClass(/line-through/);
    });
});

/* eslint-disable @typescript-eslint/no-explicit-any */
import { test, expect } from "@playwright/test";

test.describe("Agents Dashboard", () => {
    test("renders agents list", async ({ page }: {page: any}) => {
        await page.goto("/dashboard/agents");
        await expect(page.getByText("Agent One")).toBeVisible();
    });

    test("shows active/inactive status", async ({ page }: {page: any}) => {
        await page.goto("/dashboard/agents");
        await expect(page.getByText("✅")).toBeVisible();
        await expect(page.getByText("❌")).toBeVisible();
    });
});

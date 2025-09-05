/* eslint-disable @typescript-eslint/no-explicit-any */
import { test, expect } from "@playwright/test";

test.describe("Invite Codes Dashboard", () => {
    test("can list and copy invite codes", async ({ page }: {page: any}) => {
        await page.goto("/dashboard/invite-codes");

        // Wait for first invite code to load
        await expect(page.getByText(/Invite Codes/i)).toBeVisible();

        // Copy button works
        const copyBtn = page.getByRole("button", { name: /Copy/i }).first();
        await copyBtn.click();

        // Clipboard content matches code text
        const codeText = await page.locator("tbody tr td").first().textContent();
        const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
        expect(clipboardText?.trim()).toBe(codeText?.trim());
    });

    test("can create a new invite code", async ({ page }: {page: any}) => {
        await page.goto("/dashboard/invite-codes");

        await page.getByRole("button", { name: /\+ New Invite Code/i }).click();

        await page.fill("input[placeholder='Team Name']", "E2E Team");
        await page.selectOption("select", "agent");
        await page.fill("input[placeholder='Max Uses']", "5");

        await page.getByRole("button", { name: /Create/i }).click();

        // Redirects back and shows new team
        await expect(page.getByText("E2E Team")).toBeVisible();
    });
})

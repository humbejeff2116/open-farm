/* eslint-disable @typescript-eslint/no-explicit-any */
// tests/e2e/reports.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Reports Dashboard", () => {
    test.beforeEach(async ({ page }: {page: any}) => {
        // Assume login helper exists
        await page.goto("/login");
        await page.fill('input[name="email"]', "admin@example.com");
        await page.fill('input[name="password"]', "password123");
        await page.click("button[type=submit]");
        await page.waitForURL("/dashboard");
        await page.goto("/dashboard/reports");
    });

    test("applies filters", async ({ page }: {page: any}) => {
        await page.selectOption("select[name=status]", "resolved");
        await expect(page.locator("table")).toContainText("Soil pH imbalance");
    });

    test("saves and applies a preset", async ({ page }: {page: any}) => {
        await page.click("button:has-text('Save Filter')");
        // Mocked prompt - Playwright can stub dialogs
        page.once("dialog", async (dialog: any) => {
        expect(dialog.message()).toContain("Preset name?");
        await dialog.accept("My Preset");
        });
        await page.click("button:has-text('Save Filter')");

        await page.selectOption("select", { label: "My Preset" });
        await expect(page.locator("table")).toContainText("Soil pH imbalance");
    });

    test("renders analytics charts", async ({ page }: {page: any}) => {
        await expect(page.locator("text=Reports by Type")).toBeVisible();
        await expect(page.locator("text=Weekly Trends")).toBeVisible();
    });

    test("drill-down filters via chart click", async ({ page }: {page: any}) => {
        // Click chart slice (Pie slice gets rendered as <path>)
        const slice = page.locator("svg path").first();
        await slice.click({ force: true });
        await expect(page.locator("table")).toContainText("Maize disease outbreak");
    });

    test("exports reports by type", async ({ page }: {page: any}) => {
        const [ download ] = await Promise.all([
        page.waitForEvent("download"),
        page.click("button:has-text('Export By Type')"),
        ]);
        expect(await download.suggestedFilename()).toContain("reports-by-type.csv");
    });

    test("exports trends", async ({ page }: {page: any}) => {
        const [ download ] = await Promise.all([
        page.waitForEvent("download"),
        page.click("button:has-text('Export Trends')"),
        ]);
        expect(await download.suggestedFilename()).toContain("reports-trends.csv");
    });
});

test.describe("Reports Dashboard Extended", () => {
    test.beforeEach(async ({ page }: {page: any}) => {
        await page.goto("/login");
        await page.fill('input[name="email"]', "admin@example.com");
        await page.fill('input[name="password"]', "password123");
        await page.click("button[type=submit]");
        await page.waitForURL("/dashboard");
        await page.goto("/dashboard/reports");
    });

    test("deletes a preset", async ({ page }: {page: any}) => {
        // Save a preset first
        page.once("dialog", async (dialog: any) => {
        await dialog.accept("Temp Preset");
        });
        await page.click("button:has-text('Save Filter')");

        // Delete preset via dropdown/option
        await page.click("button:has-text('Delete Preset')");
        await expect(page.locator("select")).not.toContainText("Temp Preset");
    });

    test("renders KPI cards correctly", async ({ page }: {page: any}) => {
        await expect(page.getByText(/Total Reports/i)).toBeVisible();
        await expect(page.getByText(/Open Reports/i)).toBeVisible();
        await expect(page.getByText(/Resolved Reports/i)).toBeVisible();

        // Verify numbers rendered (example values from seed/test DB)
        const total = await page.locator(".kpi-total").innerText();
        expect(Number(total)).toBeGreaterThan(0);
    });

    test("filters applied via KPI card click", async ({ page }: {page: any}) => {
        const openKpi = page.locator(".kpi-open");
        await openKpi.click();
        // Expect filtered table (only open reports)
        await expect(page.locator("table")).toContainText("Open");
    });
});


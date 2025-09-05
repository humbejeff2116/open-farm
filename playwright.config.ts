import { defineConfig } from "@playwright/test";


export default defineConfig({
    testDir: "./src/tests/e2e",
    timeout: 30_000,
    use: {
        baseURL: "http://localhost:3000", // Next.js dev server
        headless: true,
        viewport: { width: 1280, height: 800 },
        ignoreHTTPSErrors: true,
        trace: "on-first-retry",
        video: "retain-on-failure",
        screenshot: "only-on-failure",
    },
    reporter: [["html", { open: "never" }]],
    webServer: {
        command: "pnpm dev",
        url: "http://localhost:3000",
        timeout: 120_000,
        reuseExistingServer: !process.env.CI,
    },
})

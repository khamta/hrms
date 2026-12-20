import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import { PrismaClient } from "@prisma/client";

const ASSETS_DIR = join(process.cwd(), "docs", "thesis", "assets");
const PORT = 3098;
const BASE_URL = `http://localhost:${PORT}`;

const CHROME_PATHS = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];

function findBrowser(): string {
  for (const p of CHROME_PATHS) {
    if (existsSync(p)) return p;
  }
  throw new Error("Chrome or Edge executable not found.");
}

async function waitForServer(url: string, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Server did not start within ${timeoutMs}ms`);
}

async function main() {
  mkdirSync(ASSETS_DIR, { recursive: true });

  const prisma = new PrismaClient();
  const firstPayrollItem = await prisma.payrollItem.findFirst({
    orderBy: { employee: { code: "asc" } },
  });
  await prisma.$disconnect();

  const baseUrl = BASE_URL;
  let server: ReturnType<typeof spawn> | null = null;

  console.log(`Starting Next.js dev server on port ${PORT}...`);
  const nextJsBin = join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
  server = spawn(process.execPath, [nextJsBin, "dev", "-p", String(PORT)], {
    cwd: process.cwd(),
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, PORT: String(PORT), NEXTAUTH_URL: BASE_URL },
  });
  server.stderr?.on("data", (d) => process.stderr.write(d));

  let browser: Awaited<ReturnType<typeof chromium.launch>> | null = null;

  try {
    await waitForServer(`${baseUrl}/login`, 45000);
    console.log("HRMS server ready. Launching headless browser...");

    browser = await chromium.launch({
      executablePath: findBrowser(),
      headless: true,
      args: ["--no-sandbox"],
    });

    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    await context.addCookies([
      { name: "locale", value: "lo", domain: "localhost", path: "/" },
    ]);

    const page = await context.newPage();

    // 1. Login Page
    await page.goto(`${baseUrl}/login`, { waitUntil: "networkidle" });
    await page.waitForTimeout(450);
    await page.screenshot({ path: join(ASSETS_DIR, "fig-4-1-login.png") });
    console.log("  ✓ fig-4-1-login.png");

    // 2. Standalone Kiosk Page
    await page.goto(`${baseUrl}/kiosk`, { waitUntil: "networkidle" });
    await page.waitForTimeout(450);
    await page.screenshot({ path: join(ASSETS_DIR, "fig-4-9-kiosk.png") });
    console.log("  ✓ fig-4-9-kiosk.png");

    // 3. Sign in as HR Admin
    await page.goto(`${baseUrl}/login`, { waitUntil: "networkidle" });
    await page.fill("#email", "admin@hrms.la");
    await page.fill("#password", "admin123");
    await Promise.all([
      page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 25000 }),
      page.click('button[type="submit"]'),
    ]);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(600);

    // UI Application Screens (media: screen)
    const uiRoutes: Array<{ file: string; path: string }> = [
      { file: "fig-4-2-dashboard.png", path: "/" },
      { file: "fig-4-3-organizations.png", path: "/organizations" },
      { file: "fig-4-4-work-shifts.png", path: "/work-shifts" },
      { file: "fig-4-5-employees.png", path: "/employees" },
      { file: "fig-4-6-leave-types.png", path: "/leave-types" },
      { file: "fig-4-7-welfare-types.png", path: "/welfare-types" },
      { file: "fig-4-8-attendance-scan.png", path: "/attendance-scan" },
      { file: "fig-4-10-attendance-logs.png", path: "/attendance-logs" },
      { file: "fig-4-11-leave-requests.png", path: "/leave-requests" },
      { file: "fig-4-12-overtime.png", path: "/overtime-requests" },
      { file: "fig-4-13-welfare.png", path: "/welfare-benefits" },
      { file: "fig-4-14-payroll.png", path: "/payroll" },
      { file: "fig-4-15-performance.png", path: "/performance" },
      { file: "fig-4-25-audit-logs.png", path: "/audit-logs" },
    ];

    for (const r of uiRoutes) {
      await page.goto(`${baseUrl}${r.path}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(450);
      await page.screenshot({ path: join(ASSETS_DIR, r.file) });
      console.log(`  ✓ ${r.file}`);
    }

    // Printable A4 Report Print-Outs (emulate @media print so sidebar/buttons hide cleanly!)
    await page.setViewportSize({ width: 1024, height: 1400 });
    await page.emulateMedia({ media: "print" });

    const printRoutes: Array<{ file: string; path: string }> = [
      { file: "fig-4-16-report-employees.png", path: "/reports?tab=employees" },
      { file: "fig-4-17-report-attendance.png", path: "/reports?tab=attendance" },
      { file: "fig-4-18-report-late-ot.png", path: "/reports?tab=late-ot" },
      { file: "fig-4-19-report-leave.png", path: "/reports?tab=leave" },
      { file: "fig-4-20-report-welfare.png", path: "/reports?tab=welfare" },
      { file: "fig-4-21-report-payroll.png", path: "/reports?tab=payroll" },
      { file: "fig-4-22-report-kpi.png", path: "/reports?tab=kpi" },
      ...(firstPayrollItem
        ? [{ file: "fig-4-23-payslip.png", path: `/payroll/payslip/${firstPayrollItem.id}` }]
        : []),
      { file: "fig-4-24-id-cards.png", path: "/reports/id-cards" },
    ];

    for (const r of printRoutes) {
      await page.goto(`${baseUrl}${r.path}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(450);
      await page.screenshot({ path: join(ASSETS_DIR, r.file), fullPage: true });
      console.log(`  ✓ ${r.file} (A4 Print-Out)`);
    }

    console.log("All 25 HRMS UI & Print-Out screenshots captured successfully!");
  } finally {
    if (browser) await browser.close();
    if (server) {
      server.kill("SIGTERM");
      if (server.pid) {
        spawn("taskkill", ["/pid", String(server.pid), "/f", "/t"], { stdio: "ignore" });
      }
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

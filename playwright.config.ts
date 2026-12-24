import { defineConfig, devices } from "@playwright/test";

/**
 * Prueba la versión de producción: antes hay que ejecutar `npm run build`.
 * CHROMIUM_PATH permite usar un Chromium ya instalado.
 */
const puerto = Number(process.env.PUERTO_PRUEBAS ?? 3100);
const chromium = {
  browserName: "chromium" as const,
  launchOptions: {
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
    // El 3D se prueba con la tarjeta gráfica real cuando se puede.
    args: process.platform === "darwin" ? ["--use-angle=metal", "--ignore-gpu-blocklist"] : [],
  },
};

export default defineConfig({
  testDir: "./pruebas",
  outputDir: "./.pruebas",
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  reporter: "line",
  use: { baseURL: `http://localhost:${puerto}`, locale: "es-MX", timezoneId: "America/Mazatlan" },
  webServer: {
    command: `npm run start -- -p ${puerto}`,
    url: `http://localhost:${puerto}`,
    reuseExistingServer: true,
  },
  projects: [
    { name: "iphone", use: { ...devices["iPhone 15"], ...chromium } },
    { name: "android", use: { ...devices["Pixel 7"], ...chromium } },
    { name: "tablet", use: { ...devices["iPad (gen 7)"], ...chromium } },
    { name: "laptop", use: { ...chromium, viewport: { width: 1366, height: 768 } } },
    { name: "escritorio", use: { ...chromium, viewport: { width: 1920, height: 1080 } } },
  ],
});

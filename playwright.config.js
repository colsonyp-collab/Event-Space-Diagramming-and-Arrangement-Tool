const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'tests',
  timeout: 60000,
  workers: 2,
  reporter: 'list',
  use: {
    viewport: { width: 1280, height: 800 },
    launchOptions: {
      // Set CHROME_PATH to use a browser you already have.
      executablePath: process.env.CHROME_PATH || undefined,
      // Draw 3D in software, so the tests also run on machines without a graphics card.
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    },
  },
});

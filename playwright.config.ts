import { defineConfig } from '@playwright/test';
import * as dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. */
  use: {
    /* Base URL to use in actions like `await request.get('/')`. */
    baseURL: process.env.PLAYWRIGHT_TEST_BASE_URL,
    
    /* Collect trace when retrying the failed test. */
    trace: 'on-first-retry',
    
    /* Additional API-specific configurations could go here */
    extraHTTPHeaders: {
      'Accept': 'application/json',
    },
  },

  /* Projects Configuration - Optimized for API testing by removing browser environments */
  projects: [
    {
      name: 'API Tests',
      // No browser configuration ensures it runs without UI overhead
    },
  ],
});

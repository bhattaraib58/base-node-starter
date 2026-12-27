import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js'],
      reporter: ['text', 'html', 'lcovonly'],
      thresholds: { statements: 70, branches: 70, functions: 60, lines: 70 }
    },
    env: {
      NODE_ENV: 'test',
      LOG_LEVEL: 'silent',
      APP_BASE_PATH: '/',
      DOTENV_CONFIG_PATH: '.env.test'
    }
  }
});

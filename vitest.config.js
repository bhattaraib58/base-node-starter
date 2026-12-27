import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    env: {
      NODE_ENV: 'test',
      LOG_LEVEL: 'silent',
      APP_BASE_PATH: '/',
      DOTENV_CONFIG_PATH: '.env.test'
    }
  }
});

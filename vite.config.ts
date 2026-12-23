import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    env: { VITE_BASE_URL: 'http://api.test/api' },
    restoreMocks: true,
  },
});

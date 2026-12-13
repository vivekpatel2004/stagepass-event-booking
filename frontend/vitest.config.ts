import {defineConfig} from 'vitest/config';import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],test:{
 environment:'jsdom',
 setupFiles:['./src/test/setup.ts'],
 include:['src/**/*.{test,spec}.{ts,tsx}'],
 clearMocks:true,
 reporters:['default','json','html'],
 outputFile:{json:'reports/vitest-results.json',html:'reports/vitest-report.html'},
 coverage:{
  provider:'v8',
  reporter:['text','html','json-summary'],
  reportsDirectory:'coverage',
  include:['src/**/*.{ts,tsx}'],
  exclude:['src/**/*.test.{ts,tsx}','src/test/**']
 }
}});

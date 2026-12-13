import {defineConfig} from 'vitest/config';
export default defineConfig({test:{
 environment:'node',
 setupFiles:['./src/test/setup.ts'],
 clearMocks:true,
 restoreMocks:true,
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

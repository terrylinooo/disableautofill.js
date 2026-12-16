/* eslint-disable import/no-extraneous-dependencies, import/default */
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';

// The CommonJS build exports the class itself, so `require` needs its own declaration file.
const writeCommonJsTypes = (): void => {
  const types = readFileSync(resolve(__dirname, 'dist/index.d.ts'), 'utf8')
    .replace('export default Main;', 'export = Main;')
    .replace('export { }', '')
    // Declaring the global twice conflicts when a project loads both files.
    .replace(/declare global \{[\s\S]*?\n\}\n/, '');
  writeFileSync(resolve(__dirname, 'dist/index.d.cts'), types);
};

export default defineConfig({
  plugins: [dts({ include: ['src'], rollupTypes: true, afterBuild: writeCommonJsTypes })],
  server: {
    host: '0.0.0.0',
    port: 9527,
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'disableautofill',
      formats: ['es', 'umd', 'cjs'],
      fileName: (format) => {
        if (format === 'umd') {
          return 'disableautofill.js';
        }
        return format === 'cjs' ? 'disableautofill.cjs' : `disableautofill.${format}.js`;
      },
    },
  },
});

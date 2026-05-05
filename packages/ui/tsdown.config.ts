import { defineConfig } from 'tsdown';
import Vue from 'unplugin-vue/rolldown';
import copy from 'rollup-plugin-copy'

export default defineConfig({
  entry: ['./src/components/spinner/index.ts'],
  outDir: 'dist/components/spinner',
  dts: false,
  format: ['esm'],
  clean: true,
  deps: { neverBundle: ['vue'] },
  plugins: [
    Vue(),
    copy({
      targets: [
        { src: 'src/components/spinner/Spinner.d.ts', dest: 'dist/components/spinner/' },
      ]
    })
  ],
  outExtensions: () => ({ js: '.mjs', dts: '.d.ts' }),
});

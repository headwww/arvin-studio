import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import { defineConfig } from 'tsdown';
import { tsxResolveTypes } from 'vite-plugin-tsx-resolve-types';

export default defineConfig({
  // 关键：d.ts 用独立 tsconfig，排除 vue.d.ts 的 module augmentation
  tsconfig: './tsconfig.build.json',
  plugins: [
    tsxResolveTypes({
      defaultPropsToUndefined: ['Boolean'],
    }),
    vueJsx(),
    vue(),
  ],
  entry: [
    'src/**/*.ts',
    'src/**/*.tsx',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
    '!src/**/*.test.*',
  ],
  unbundle: true,
  // index.with-locales.ts 使用 import.meta.glob 收集语言包，需要开启插件支持
  globImport: true,
  format: 'es',
  target: 'es2022',
  outExtensions() {
    return {
      js: '.js',
      dts: '.d.ts',
    };
  },
  // minify: true,
  clean: true,
  copy: [{ from: 'src/style/reset.css', to: 'dist' }],
  deps: {
    neverBundle: true,
    onlyImport: [
      'vue',
      '@vueuse/core',
      'dayjs',
      'dom-zindex',
      'scroll-into-view-if-needed',
      'throttle-debounce',
      /^@arvin-studio\//,
    ],
  },
});

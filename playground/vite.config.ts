import { fileURLToPath } from 'node:url';

import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import { defineConfig } from 'vite';
import { lazyImport, VxeResolver } from 'vite-plugin-lazy-import';
import { tsxResolveTypes } from 'vite-plugin-tsx-resolve-types';

export default defineConfig({
  resolve: {
    alias: [
      // 开发期直引源码，避免 dist 产物的 ESM 循环依赖初始化顺序问题。
      {
        find: /^@arvin-studio\/ui$/,
        replacement: fileURLToPath(
          new URL('../packages/ui-next/ui/src/index.ts', import.meta.url),
        ),
      },
    ],
  },
  plugins: [
    lazyImport({
      resolvers: [
        VxeResolver({
          libraryName: 'vxe-pc-ui',
        }),
        VxeResolver({
          libraryName: 'vxe-table',
        }),
      ],
    }),
    // TODO 编译时自动将 defineComponent 泛型参数中的 TypeScript 类型提取为运行时 props 声明。
    // 使得组件库源码无需手动维护 props: [...] 数组，直接从类型推导。
    // defaultPropsToUndefined: ['Boolean'] — Vue 对未传的 Boolean prop 默认填 false，
    // 此选项将 Boolean 类型的 prop 默认值改为 undefined，
    // 保留 boolean | undefined 的三态语义（未传 / true / false）。
    //
    // ⚠️ 仅用于开发期源码直引场景（monorepo workspace:* 源码消费）。
    // 打包发布时构建产物已包含运行时 props 声明，消费方无需安装此插件。
    tsxResolveTypes({
      defaultPropsToUndefined: ['Boolean'],
    }),
    vueJsx({
      // 尝试配置
      mergeProps: false,
      // 或者
      transformOn: false,
    }),
    vue(),
  ],
});

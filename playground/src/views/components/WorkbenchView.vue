<script setup lang="ts">
import DemoWorkbench from '../../demos/DemoWorkbench.vue';
</script>

<template>
  <section class="page">
    <h2>Workbench 工作台</h2>
    <p>
      Workbench 是面向工具型应用的窗口式布局组件。它保留 Layplux
      的面板生命周期、焦点管理、可拖拽尺寸与<code>DockPinned / DockUnpinned / Undock</code>
      视图模式，同时改用 ui-next 的组件、主题令牌、图标与语言体系。
    </p>
    <p>
      面板标题栏的更多菜单使用 <code>Dropdown</code>，标题提示使用
      <code>Tooltip</code>，操作按钮使用 <code>Button</code>。本页内容来自
      <code>src/demos/DemoWorkbench.vue</code>。
    </p>

    <DemoWorkbench />
  </section>
</template>

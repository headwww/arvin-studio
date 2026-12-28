import { ArvinStudio } from '@arvin-studio/core';
import { createGanttChartExtension } from './gantt-chart';

// TODO 还没有review这个插件实现的逻辑
ArvinStudio.hooks.add('ganttChartModule', {
  setupGantt($asGantt: any) {
    return createGanttChartExtension($asGantt);
  },
});

export * from './gantt-chart';

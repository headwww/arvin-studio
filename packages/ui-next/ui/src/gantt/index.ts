import type { App } from 'vue';

import Gantt from './gantt';

import './module/gantt-chart';

export type { GanttLocale } from './locale';
(Gantt as any).install = (app: App) => {
  app.component(Gantt.name, Gantt);
};

export * from './types/gantt';
export default Gantt;

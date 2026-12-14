import type { App } from 'vue';

import Gantt from './gantt';

(Gantt as any).install = (app: App) => {
  app.component(Gantt.name, Gantt);
};

export type { GanttLocale } from './locale';
export * from './types/gantt';
export default Gantt;

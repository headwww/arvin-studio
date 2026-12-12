import type { App } from 'vue';

import Gantt from './gantt';

(Gantt as any).install = (app: App) => {
  app.component(Gantt.name, Gantt);
};

export * from './types/gantt';
export default Gantt;

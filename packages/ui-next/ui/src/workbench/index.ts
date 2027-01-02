import type { App } from 'vue';

import Workbench from './Workbench';

(Workbench as any).install = (app: App) => {
  app.component(Workbench.name!, Workbench);
};

export { HorizontalAreaView, SideAreaView } from './components/AreaView';
export { Workbench };
export { CenterAreaView } from './components/CenterAreaView';
export { default as PanelView } from './components/PanelView';
export { SkeletonView } from './components/SkeletonView';
export { default as TitleView } from './components/TitleView';
export type { TitleContent } from './components/TitleView';
export { WidgetTitleView, WidgetView } from './components/WidgetView';
export { createWorkbenchEventBus } from './core/event';

export type { WorkbenchEventBus } from './core/event';
export { Focusable, FocusTracker } from './core/focus-tracker';
export type { FocusableConfig } from './core/focus-tracker';
export { useSkeleton } from './core/skeleton';
export type { ISkeleton } from './core/skeleton';
export { useWidget } from './core/widget';
export type { IWidget } from './core/widget';
export { useWorkbench } from './hooks/useWorkbench';
export type { WorkbenchController } from './hooks/useWorkbench';
export { workbenchEnUS, workbenchZhCN } from './locale';
export * from './types';
export type { WorkbenchProps } from './Workbench';

export default Workbench;

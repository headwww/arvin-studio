import type { Ref, RenderFunction } from 'vue';

import type { AsUseInitVScrollbarInternalData } from '@arvin-studio/core';

import type { AsComponentBaseOptions } from '../../table/types/common';
import type {
  AsTableConstructor,
  AsTablePrivateMethods,
} from '../../table/types/table';
import type { AsGanttDefines } from './gantt';

export interface AsGanttViewConstructor
  extends AsComponentBaseOptions, AsGanttViewMethods {
  internalData: GanttViewInternalData;
  reactData: GanttViewReactData;
  renderVN: RenderFunction;
}

export interface GanttViewInternalData extends AsUseInitVScrollbarInternalData {
  elemStore: {
    [key: string]: null | Ref<HTMLElement>;
  };
  todayDateMaps: Record<string, string>;
  visibleColumn: AsGanttDefines.ViewColumn[];
  xeTable: (AsTableConstructor & AsTablePrivateMethods) | null;
}

export interface GanttViewReactData {
  headerGroups: AsGanttDefines.GroupColumn[];
  scrollYLoad: boolean;
  tableColumn: AsGanttDefines.ViewColumn[];
  tableData: any[];
  viewCellWidth: number;
}

export interface AsGanttViewPrivateMethods {
  triggerBodyScrollEvent(evnt: Event): void;
  triggerHeaderScrollEvent(evnt: Event): void;
}

export interface AsGanttViewMethods {}

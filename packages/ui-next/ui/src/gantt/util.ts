import type { AsTableDefines, AsTablePropTypes } from '../table/types/table';
import type { AsGanttDefines, AsGanttTaskType } from './types/gantt';

export function getRefElem(refEl: any) {
  if (refEl) {
    const rest = refEl.value;
    if (rest) {
      return (rest.$el || rest) as HTMLElement;
    }
  }
  return null;
}

export function getCalcHeight(height: 'unset' | null | number | undefined) {
  if (height === 'unset') {
    return 0;
  }
  return height || 0;
}

export function getCellRestHeight(
  rowRest: AsTableDefines.RowCacheItem,
  cellOpts: AsTablePropTypes.CellConfig,
  defaultRowHeight: number,
) {
  return (
    rowRest.resizeHeight ||
    cellOpts.height ||
    rowRest.height ||
    defaultRowHeight
  );
}

export function getTaskBarLeft(
  chartRest: any | AsGanttDefines.RowCacheItem,
  viewCellWidth: number,
) {
  return chartRest ? viewCellWidth * chartRest.oLeftSize : 0;
}

export function getTaskBarWidth(
  chartRest: any | AsGanttDefines.RowCacheItem,
  viewCellWidth: number,
) {
  return chartRest && chartRest.oWidthSize
    ? Math.max(
        1,
        chartRest ? Math.floor(viewCellWidth * chartRest.oWidthSize) - 1 : 0,
      )
    : 0;
}

const taskTypeMaps: Record<AsGanttTaskType, boolean> = {
  milestone: true,
  subview: true,
};
export function hasMilestoneTask(type: string) {
  return type === 'milestone';
}
export function hasSubviewTask(type: string) {
  return type === 'subview';
}
export function getTaskType(type: string) {
  return taskTypeMaps[type as AsGanttTaskType]
    ? (type as AsGanttTaskType)
    : 'default';
}

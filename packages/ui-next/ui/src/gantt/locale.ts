import type { AsGanttDefines } from './types/gantt';

/**
 * 甘特图国际化文案
 */
export interface GanttLocale {
  /**
   * 星期文案，键为 w0 ~ w6（0 表示周日）
   */
  dayss: Record<string, string>;
  /**
   * 时间轴步长大于 1 时的区间标题
   */
  stepFormat: Record<AsGanttDefines.ColumnScaleType, string>;
  /**
   * 时间轴完整标题
   */
  tFullFormat: Record<AsGanttDefines.ColumnScaleType, string>;
  /**
   * 时间轴简写标题
   */
  tSimpleFormat: Record<AsGanttDefines.ColumnScaleType, string>;
}

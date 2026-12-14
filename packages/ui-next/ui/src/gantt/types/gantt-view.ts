import type { ComputedRef, Ref, RenderFunction } from 'vue';

import type {
  AsUseInitVScrollbarInternalData,
  AsUseInitVScrollbarReactData,
} from '@arvin-studio/core';

import type { AsScrollbarPropTypes } from '../../scrollbar';
import type {
  AsComponentBaseOptions,
  DefineAsComponentInstance,
} from '../../table/types/common';
import type {
  AsTableConstructor,
  AsTableMethods,
  AsTablePrivateMethods,
} from '../../table/types/table';
import type { AsGanttDefines } from './gantt';

export interface AsGanttViewConstructor
  extends AsComponentBaseOptions, AsGanttViewMethods {
  getComputeMaps(): GanttViewPrivateComputed;
  getRefMaps(): GanttViewPrivateRef;
  internalData: GanttViewInternalData;
  reactData: GanttViewReactData;
  renderVN: RenderFunction;
}

export type AsGanttViewInstance = DefineAsComponentInstance<
  AsGanttViewProps,
  AsGanttViewConstructor
>;

interface AsGanttViewProps {}

export interface GanttViewInternalData extends AsUseInitVScrollbarInternalData {
  asTable: (AsTableConstructor & AsTablePrivateMethods) | null;
  chartMaps: Record<string, AsGanttDefines.RowCacheItem>;
  elemStore: {
    [key: string]: null | Ref<HTMLElement>;
  };
  endMaps: Record<string, any>;

  inBodyScroll?: boolean;
  inFooterScroll?: boolean;
  inHeaderScroll?: boolean;

  // 滚动属性
  intoRunScroll?: boolean;
  inVirtualScroll?: boolean;
  inWheelScroll?: boolean;
  isSyncTableScrollTop?: boolean;

  lcsRunTime?: number | undefined;

  // 同步滚动
  lcsTimeout?: number | undefined;
  // 横向虚拟
  lxRunTime?: number | undefined;
  lxTimeout?: number | undefined;
  // 纵向虚拟
  lyRunTime?: number | undefined;
  lyTimeout?: number | undefined;
  rceRunTime?: number | undefined;
  rceTimeout?: number | undefined;
  scrollRenderType?: '' | 'left' | 'right';
  // 存放横向 X 虚拟滚动相关的信息
  scrollXStore: {
    endIndex: number;
    offsetSize: number;
    preloadSize: number;
    startIndex: number;
    visibleEndIndex: number;
    visibleSize: number;
    visibleStartIndex: number;
  };
  startMaps: Record<string, any>;
  todayDateMaps: Record<string, string>;
  visibleColumn: AsGanttDefines.ViewColumn[];
}

export interface GanttViewPrivateRef {
  refElem: Ref<HTMLDivElement | undefined>;
  refScrollXHandleElem: Ref<HTMLDivElement | undefined>;
  refScrollYHandleElem: Ref<HTMLDivElement | undefined>;
}

export interface GanttViewPrivateComputed {
  computeNowLineLeft: ComputedRef<number>;
  computeScaleDateList: ComputedRef<Date[]>;
  computeScrollbarXToTop: ComputedRef<boolean>;
  computeScrollbarYToLeft: ComputedRef<boolean>;
  computeScrollXAutoHide: ComputedRef<
    AsScrollbarPropTypes.AutoHide | undefined
  >;
  computeScrollXHeight: ComputedRef<number | undefined>;
  computeScrollXVisible: ComputedRef<
    'auto' | 'hidden' | 'visible' | boolean | undefined
  >;
  computeScrollYAutoHide: ComputedRef<
    AsScrollbarPropTypes.AutoHide | undefined
  >;
  computeScrollYVisible: ComputedRef<
    'auto' | 'hidden' | 'visible' | boolean | undefined
  >;
  computeScrollYWidth: ComputedRef<number | undefined>;
}

export interface GanttViewReactData extends AsUseInitVScrollbarReactData {
  headerGroups: AsGanttDefines.GroupColumn[];
  isScrollXBig: boolean;
  isScrollYBig: boolean;
  // 最后滚动时间戳
  lastScrollTime: number;
  lazScrollLoading: boolean;
  maxViewDate: Date | null;

  minViewDate: Date | null;
  // 是否存在横向滚动条
  overflowX: boolean;

  // 是否存在纵向滚动条
  overflowY: boolean;
  // 横向滚动条的高度
  scrollbarHeight: number;
  // 纵向滚动条的宽度
  scrollbarWidth: number;
  scrollVMLoading: boolean;
  scrollXLeft: number;
  // 是否启用了横向 X 可视渲染方式加载
  scrollXLoad: boolean;
  scrollXWidth: number;

  scrollYHeight: number;
  // 是否启用了纵向 Y 可视渲染方式加载
  scrollYLoad: boolean;
  scrollYTop: number;
  tableColumn: AsGanttDefines.ViewColumn[];
  tableData: any[];

  viewCellWidth: number;
}

export interface AsGanttViewPrivateMethods {
  /**
   * @private
   */
  handleLazyRecalculate(): Promise<void>;
  /**
   * @private
   */
  handleSyncScrollTop(params: { scrollTop: number }): void;
  /**
   * @private
   */
  handleUpdateCurrentRow(row?: any): void;
  /**
   * @private
   */
  handleUpdateHoverRow(row?: any): void;
  /**
   * @private
   */
  handleUpdateStyle(): void;
  /**
   * @private
   */
  handleUpdateSXSpace(): void;
  /**
   * @private
   */
  handleUpdateSYSpace(): void;
  /**
   * @private
   */
  handleUpdateSYStatus(scrollYLoad: boolean): void;
  /**
   * @private
   */
  triggerBodyScrollEvent(evnt: Event): void;
  /**
   * @private
   */
  triggerHeaderScrollEvent(evnt: Event): void;
  /**
   * @private
   */
  // triggerFooterScrollEvent(evnt: Event): void
  /**
   * @private
   */
  triggerVirtualScrollXEvent(evnt: Event): void;
  /**
   * @private
   */
  triggerVirtualScrollYEvent(evnt: Event): void;
  /**
   * @private
   */
  updateScrollbar(): void;
}

export interface AsGanttViewMethods {
  connectUpdate(params: {
    $table: AsTableConstructor & AsTableMethods & AsTablePrivateMethods;
  }): Promise<void>;
  /**
   * 获取滚动视图元素
   */
  getScrollViewElem(): HTMLElement | null | undefined;
  refreshData(): Promise<void>;
  updateViewData(force?: boolean): Promise<void>;
}

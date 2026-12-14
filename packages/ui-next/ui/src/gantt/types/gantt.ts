import type {
  ComponentPublicInstance,
  ComputedRef,
  Ref,
  RenderFunction,
  SetupContext,
} from 'vue';

import type { AsComponentIsVScrollbar } from '@arvin-studio/core';

import type { PaginationProps } from '../../pagination';
import type {
  AsComponentAlignType,
  AsComponentBaseOptions,
  AsComponentEventParams,
  AsComponentSizeType,
  AsComponentSlotType,
  AsComponentStatusType,
} from '../../table/types/common';
import type {
  AsTableConstructor,
  AsTableDefines,
  AsTableEmits,
  AsTableEventProps,
  AsTableListeners,
  AsTableMethods,
  AsTablePrivateMethods,
  AsTableProps,
  AsTablePropTypes,
  AsTableSlotTypes,
  ValueOf,
} from '../../table/types/table';
import type {
  AsSharedTooltipProps,
  AsSharedTooltipPropTypes,
} from '../../tooltip/shared-tooltip';

export type AsGanttInstance<D = any> = ComponentPublicInstance<
  AsGanttProps<D>,
  AsGanttConstructor<D>
>;

export type AsGanttEmits = [
  ...AsTableEmits,
  'pageChange',
  'zoom',
  'taskCellClick',
  'taskCellDblclick',
  'taskBarMouseenter',
  'taskBarMouseleave',
  'taskBarClick',
  'taskBarDblclick',
  'taskViewCellClick',
  'taskViewCellDblclick',
  'taskMoveStart',
  'taskMoveDrag',
  'taskMoveEnd',
  'taskResizeStart',
  'taskResizeDrag',
  'taskResizeEnd',
  'taskLinkClick',
  'taskLinkDblclick',
  'taskLinkRemove',
];

export interface AsGanttEventProps<D = any> extends AsTableEventProps<D> {
  onPageChange?: AsGanttEvents.PageChange<D>;
  onTaskBarClick?: AsGanttEvents.TaskBarClick<D>;
  onTaskBarDblclick?: AsGanttEvents.TaskBarDblclick<D>;
  onTaskCellClick?: AsGanttEvents.TaskCellClick<D>;
  onTaskCellDblclick?: AsGanttEvents.TaskCellDblclick<D>;
  onTaskLinkClick?: AsGanttEvents.TaskLinkRemove<D>;
  onTaskLinkDblclick?: AsGanttEvents.TaskLinkDblclick<D>;
  onTaskLinkRemove?: AsGanttEvents.TaskLinkRemove<D>;
  onTaskMoveDrag?: AsGanttEvents.TaskMoveDrag<D>;
  onTaskMoveEnd?: AsGanttEvents.TaskMoveEnd<D>;
  onTaskMoveStart?: AsGanttEvents.TaskMoveStart<D>;
  onTaskResizeDrag?: AsGanttEvents.TaskResizeDrag<D>;
  onTaskResizeEnd?: AsGanttEvents.TaskResizeEnd<D>;
  onTaskResizeStart?: AsGanttEvents.TaskResizeStart<D>;
  onTaskViewCellClick?: AsGanttEvents.TaskViewCellClick<D>;
  onTaskViewCellDblclick?: AsGanttEvents.TaskViewCellDblclick<D>;
}

export interface AsGanttListeners<D = any> extends AsTableListeners<D> {
  pageChange?: AsGanttEvents.PageChange<D>;
  taskBarClick?: AsGanttEvents.TaskBarClick<D>;
  taskBarDblclick?: AsGanttEvents.TaskBarDblclick<D>;
  taskCellClick?: AsGanttEvents.TaskCellClick<D>;
  taskCellDblclick?: AsGanttEvents.TaskCellDblclick<D>;
  taskLinkClick?: AsGanttEvents.TaskLinkClick<D>;
  taskLinkDblclick?: AsGanttEvents.TaskLinkDblclick<D>;
  taskLinkRemove?: AsGanttEvents.TaskLinkRemove<D>;
  taskMoveDrag?: AsGanttEvents.TaskMoveDrag<D>;
  taskMoveEnd?: AsGanttEvents.TaskMoveEnd<D>;
  taskMoveStart?: AsGanttEvents.TaskMoveStart<D>;
  taskResizeDrag?: AsGanttEvents.TaskResizeDrag<D>;
  taskResizeEnd?: AsGanttEvents.TaskResizeEnd<D>;
  taskResizeStart?: AsGanttEvents.TaskResizeStart<D>;
  taskViewCellClick?: AsGanttEvents.TaskViewCellClick<D>;
  taskViewCellDblclick?: AsGanttEvents.TaskViewCellDblclick<D>;
}

export namespace AsGanttEvents {
  export type PageChange<D = any> = (
    params: AsGanttDefines.PageChangeEventParams<D>,
  ) => void;

  export type TaskCellClick<D = any> = (
    params: AsGanttDefines.TaskCellClickEventParams<D>,
  ) => void;
  export type TaskCellDblclick<D = any> = (
    params: AsGanttDefines.TaskCellDblclickEventParams<D>,
  ) => void;
  export type TaskBarClick<D = any> = (
    params: AsGanttDefines.TaskBarClickEventParams<D>,
  ) => void;
  export type TaskBarDblclick<D = any> = (
    params: AsGanttDefines.TaskBarDblclickEventParams<D>,
  ) => void;
  export type TaskViewCellClick<D = any> = (
    params: AsGanttDefines.TaskViewCellClickEventParams<D>,
  ) => void;
  export type TaskViewCellDblclick<D = any> = (
    params: AsGanttDefines.TaskViewCellDblclickEventParams<D>,
  ) => void;
  export type TaskMoveStart<D = any> = (
    params: AsGanttDefines.TaskMoveStartEventParams<D>,
  ) => void;
  export type TaskMoveDrag<D = any> = (
    params: AsGanttDefines.TaskMoveDragEventParams<D>,
  ) => void;
  export type TaskMoveEnd<D = any> = (
    params: AsGanttDefines.TaskMoveEndEventParams<D>,
  ) => void;
  export type TaskResizeStart<D = any> = (
    params: AsGanttDefines.TaskResizeStartEventParams<D>,
  ) => void;
  export type TaskResizeDrag<D = any> = (
    params: AsGanttDefines.TaskResizeDragEventParams<D>,
  ) => void;
  export type TaskResizeEnd<D = any> = (
    params: AsGanttDefines.TaskResizeEndEventParams<D>,
  ) => void;
  export type TaskLinkClick<D = any> = (
    params: AsGanttDefines.TaskLinkClickEventParams<D>,
  ) => void;
  export type TaskLinkDblclick<D = any> = (
    params: AsGanttDefines.TaskLinkDblclickEventParams<D>,
  ) => void;
  export type TaskLinkRemove<D = any> = (
    params: AsGanttDefines.TaskLinkRemoveEventParams<D>,
  ) => void;
}

export interface AsGanttSlotParams<D = any> {
  $gantt: AsGanttConstructor<D>;
  row?: D;
  rowIndex?: number;
}
export interface AsGanttSlots<D = any> {
  'column-drag-icon'?(
    params:
      | AsGanttSlotTypes.ColumnDragIconSlotParams<D>
      | AsGanttSlotTypes.RowDragIconSlotParams<D>,
  ): any;

  'row-drag-icon'?(params: AsGanttSlotTypes.RowDragIconSlotParams<D>): any;
  'task-bar'?(params: AsGanttSlotTypes.TaskBarSlotParams<D>): any;

  'task-bar-overview'?(
    params: AsGanttSlotTypes.TaskBarOverviewSlotParams<D>,
  ): any;
  'task-bar-tooltip'?(
    params: AsGanttSlotTypes.TaskBarTooltipSlotParams<D>,
  ): any;
  'task-now-line'?(params: AsGanttSlotTypes.TaskTaskNowLineSlotParams): any;
  /**
   * 自定义表格底部模板
   */
  bottom?(params: AsGanttSlotTypes.BottomSlotParams<D>): any;
  columnDragIcon?(
    params:
      | AsGanttSlotTypes.ColumnDragIconSlotParams<D>
      | AsGanttSlotTypes.RowDragIconSlotParams<D>,
  ): any;
  empty?(params: AsGanttSlotTypes.EmptySlotParams<D>): any;
  'footer-tooltip'?: (
    params: AsTableSlotTypes.FooterTooltipSlotParams<D>,
  ) => any;

  footerTooltip?: (params: AsTableSlotTypes.FooterTooltipSlotParams<D>) => any;
  'header-tooltip'?: (
    params: AsTableSlotTypes.HeaderTooltipSlotParams<D>,
  ) => any;
  headerTooltip?: (params: AsTableSlotTypes.HeaderTooltipSlotParams<D>) => any;
  /**
   * 自定义表格左边模板
   */
  left?(params: AsGanttSlotTypes.LeftSlotParams<D>): any;
  /**
   * 自定义加载中模板
   */
  loading?(params: AsGanttSlotTypes.LoadingSlotParams<D>): any;
  /**
   * 自定义分页模板
   */
  pager?(params: AsGanttSlotTypes.PagerSlotParams<D>): any;
  /**
   * 自定义表格边侧模板
   */
  right?(params: AsGanttSlotTypes.RightSlotParams<D>): any;
  rowDragIcon?(params: AsGanttSlotTypes.RowDragIconSlotParams<D>): any;
  taskBar?(params: AsGanttSlotTypes.TaskBarSlotParams<D>): any;
  taskBarOverview?(params: AsGanttSlotTypes.TaskBarOverviewSlotParams<D>): any;
  taskBarTooltip?(params: AsGanttSlotTypes.TaskBarTooltipSlotParams<D>): any;
  taskNowLine?(params: AsGanttSlotTypes.TaskTaskNowLineSlotParams): any;
  tooltip?: (params: AsTableSlotTypes.TooltipSlotParams<D>) => any;
  /**
   * 自定义表格顶部模板
   */
  top?(params: AsGanttSlotTypes.TopSlotParams<D>): any;
}

export interface AsGanttProps<D = any> extends AsTableProps<D> {
  columns?: AsGanttPropTypes.Columns<D>;
  layouts?: AsGanttPropTypes.Layouts;
  /**
   * 依赖线
   */
  links?: AsGanttPropTypes.Links<D>;
  pagerConfig?: AsGanttPropTypes.PagerConfig;
  taskBarConfig?: AsGanttPropTypes.TaskBarConfig<D>;
  taskBarMilestoneConfig?: AsGanttPropTypes.TaskBarMilestoneConfig<D>;
  taskBarMoveConfig?: AsGanttPropTypes.TaskBarMoveConfig<D>;
  taskBarMoveTooltipConfig?: AsGanttPropTypes.TaskBarMoveTooltipConfig<D>;
  taskBarResizeConfig?: AsGanttPropTypes.TaskBarResizeConfig<D>;
  taskBarResizeTooltipConfig?: AsGanttPropTypes.TaskBarResizeTooltipConfig<D>;
  taskBarSubviewConfig?: AsGanttPropTypes.TaskBarSubviewConfig<D>;
  taskBarTooltipConfig?: AsGanttPropTypes.TaskBarTooltipConfig<D>;
  taskConfig?: AsGanttPropTypes.TaskConfig;
  taskCriticalPathConfig?: AsGanttPropTypes.TaskCriticalPathConfig;
  taskLinkConfig?: AsGanttPropTypes.TaskLinkConfig;
  taskNowLineConfig?: AsGanttPropTypes.TaskNowLineConfig;
  taskSplitConfig?: AsGanttPropTypes.TaskSplitConfig;
  taskViewConfig?: AsGanttPropTypes.TaskViewConfig<D>;
  taskViewScaleConfig?: AsGanttPropTypes.TaskViewScaleConfig;
  zoomConfig?: AsGanttPropTypes.ZoomConfig;
}

export interface AsGanttPrivateRef {
  refClassifyWrapperElem: Ref<HTMLDivElement | undefined>;
  refElem: Ref<HTMLDivElement | undefined>;
  refGanttContainerElem: Ref<HTMLDivElement | undefined>;
  refPopupContainerElem: Ref<HTMLDivElement | undefined>;
  refTable: Ref<(AsTableConstructor & AsTablePrivateMethods) | undefined>;
}

export interface GanttReactData<D = any> {
  activeBarRowid: any;
  activeLink: AsGanttDefines.LinkConfObj | null;
  // 存放 bar tooltip 相关信息
  barTipStore: {
    content: string;
    params?: null | {
      $rowIndex: number;
      _rowIndex: number;
      row: D | null;
      rowIndex: number;
    };
    row: D | null;
    visible: boolean;
  };
  // 关键路径
  criticalLinks: AsGanttPropTypes.Link[];
  criticalPathFlag: number;
  criticalRowIds: string[];
  currLeftSpacing: number;
  currRightSpacing: number;
  dragLinkFromStore: {
    rowid: null | string;
    type: 0 | 1;
  };
  footerData: any[];
  isActiveCeLe: boolean;
  isZMax: boolean;
  linkList: AsGanttDefines.LinkConfObj[];
  nowTime: number;

  // 是否存在横向滚动条
  overflowX: boolean;

  // 是否存在纵向滚动条
  overflowY: boolean;
  // 横向滚动条的高度
  scrollbarHeight: number;
  // 纵向滚动条的宽度
  scrollbarWidth: number;
  showLeftView: boolean;

  showRightView: boolean;
  showSplitAnimat: boolean;
  tableLoading: boolean;
  tablePage: {
    current: number;
    pageSize: number;
    total: number;
  };
  taskScaleList: AsGanttDefines.ColumnScaleObj[];
  tZindex: number;
}
export interface GanttInternalData {
  _msTout?: any;
  _taTime?: any;
  barTipTimeout?: any;
  criticalLinkKeyMaps: Map<string, AsGanttPropTypes.Link>;
  // 关键路径
  criticalRowList: any[];

  criticalRowMaps: Map<string, any>;
  dragBarRow?: any;
  dragLineRow?: any;

  dragLinkToStore: {
    rowid: null | string;
    type: 0 | 1;
  };
  linkFromConfMaps: Record<string, AsGanttDefines.LinkConfObj[]>;
  linkToConfMaps: Record<string, AsGanttDefines.LinkConfObj[]>;

  linkUniqueMaps: Record<string, AsGanttDefines.LinkConfObj>;
  resizeTableWidth: number;
}

export interface GanttMethods<D = any> {
  /**
   * 手动关闭任务条提示
   */
  closeTaskBarTooltip(): Promise<void>;
  dispatchEvent(
    type: ValueOf<AsGanttEmits>,
    params: Record<string, any>,
    evnt: Event | null,
  ): void;
  /**
   * 获取关键路径
   */
  getCriticalPath(): {
    links: AsGanttPropTypes.Links;
    rowIds: string[];
    rows: D[];
  };
  /**
   * 获取根元素
   */
  getEl(): HTMLDivElement;
  /**
   * 获取自定义的 params 属性
   */
  getParams(): any;
  /**
   * 表格视图是否显示
   */
  hasTableViewVisible(): boolean;
  /**
   * 任务视图是否显示
   */
  hasTaskViewVisible(): boolean;
  /**
   * 隐藏表格视图
   */
  hideTableView(): Promise<void>;
  /**
   * 隐藏任务视图
   */
  hideTaskView(): Promise<void>;
  /**
   * 判断是否最大化显示
   */
  isMaximized(): boolean;
  /**
   * 如果表格处于常规状态，则最大化表格
   */
  maximize(): Promise<any>;
  /**
   * 刷新任务视图
   */
  refreshTaskView(): Promise<any>;
  /**
   * 如果表格处于最大化状态，则还原表格
   */
  revert(): Promise<any>;
  /**
   * 如果任务视图有横向滚动条，则滚动到任务视图对应的日期
   */
  scrollToDateView(colDate: Date | number | string): Promise<any>;
  /**
   * 如果有滚动条，则滚动到对应的任务视图
   */
  scrollToTaskView(rowOrRowid: any): Promise<any>;
  /**
   * 显示表格视图
   */
  showTableView(): Promise<void>;
  /**
   * 显示任务视图
   */
  showTaskView(): Promise<void>;
  /**
   * 切换表格最大化/还原
   */
  zoom(): Promise<boolean>;
}

export interface AsGanttMethods<D = any>
  extends GanttMethods<D>, Omit<AsTableMethods<D>, 'dispatchEvent'> {}

export interface GanttPrivateMethods {
  callSlot<T = any>(
    slotFunc:
      | ((params: T) => AsComponentSlotType | AsComponentSlotType[])
      | null
      | string,
    params: T,
  ): AsComponentSlotType[];
  /**
   * 内部方法
   * @private
   */
  extendTableMethods<T>(methodKeys: T[]): any;
  /**
   * 内部方法
   * @private
   */
  getExcludeHeight(): number;
  /**
   * 内部方法
   * @private
   */
  getParentElem(): HTMLElement | null;
  /**
   * 内部方法
   * @private
   */
  getParentHeight(): number;
  /**
   * @private
   */
  handleTaskBarClickEvent(
    evnt: MouseEvent,
    params: AsGanttDefines.TaskBarClickParams,
  ): void;
  /**
   * @private
   */
  handleTaskBarContextmenuEvent(
    evnt: Event,
    params: AsGanttDefines.TaskBarContextmenuParams,
  ): void;
  /**
   * @private
   */
  handleTaskBarDblclickEvent(
    evnt: MouseEvent,
    params: AsGanttDefines.TaskBarClickParams,
  ): void;
  /**
   * @private
   */
  handleTaskBarTooltipLeaveEvent(
    evnt: MouseEvent,
    params: AsGanttDefines.TaskBarMouseoverParams,
  ): void;
  /**
   * @private
   */
  handleTaskBodyContextmenuEvent(
    evnt: Event,
    params: AsGanttDefines.TaskBodyContextmenuParams,
  ): void;
  /**
   * @private
   */
  handleTaskCellClickEvent(
    evnt: MouseEvent,
    params: AsGanttDefines.TaskCellClickParams,
  ): void;
  /**
   * @private
   */
  handleTaskCellDblclickEvent(
    evnt: MouseEvent,
    params: AsGanttDefines.TaskCellClickParams,
  ): void;
  /**
   * @private
   */
  handleTaskFooterContextmenuEvent(
    evnt: Event,
    params: AsGanttDefines.TaskFooterContextmenuParams,
  ): void;
  /**
   * @private
   */
  handleTaskHeaderContextmenuEvent(
    evnt: Event,
    params: AsGanttDefines.TaskHeaderContextmenuParams,
  ): void;
  /**
   * @private
   */
  triggerTaskBarTooltipEvent(
    evnt: MouseEvent,
    params: AsGanttDefines.TaskBarMouseoverParams,
  ): void;
  /**
   * 内部方法
   * @private
   */
  triggerZoomEvent(evnt: Event): void;
}
export interface AsGanttPrivateComputed<D = any> {
  computeDateFormat: ComputedRef<string>;
  computeEndField: ComputedRef<string>;
  computeIsVScrollbar: ComputedRef<AsComponentIsVScrollbar>;
  computeMinScale: ComputedRef<AsGanttDefines.ColumnScaleObj>;
  computeProgressField: ComputedRef<string>;
  computeScaleStep: ComputedRef<number>;
  computeScaleUnit: ComputedRef<AsGanttDefines.ColumnScaleType>;
  computeScrollbarOpts: ComputedRef<AsTablePropTypes.ScrollbarConfig>;
  computeScrollbarXOpts: ComputedRef<AsTablePropTypes.ScrollbarXConfig>;
  computeScrollbarXToTop: ComputedRef<boolean>;
  computeScrollbarYOpts: ComputedRef<AsTablePropTypes.ScrollbarYConfig>;
  computeScrollbarYToLeft: ComputedRef<boolean>;
  computeSize: ComputedRef<AsComponentSizeType>;
  computeStartField: ComputedRef<string>;
  computeTaskBarMilestoneOpts: ComputedRef<
    AsGanttPropTypes.TaskBarMilestoneConfig<D>
  >;
  computeTaskBarMoveOpts: ComputedRef<AsGanttPropTypes.TaskBarMoveConfig<D>>;
  computeTaskBarMoveTooltipOpts: ComputedRef<
    AsGanttPropTypes.TaskBarMoveTooltipConfig<D>
  >;
  computeTaskBarOpts: ComputedRef<AsGanttPropTypes.TaskBarConfig<D>>;
  computeTaskBarResizeOpts: ComputedRef<
    AsGanttPropTypes.TaskBarResizeConfig<D>
  >;
  computeTaskBarResizeTooltipOpts: ComputedRef<
    AsGanttPropTypes.TaskBarResizeTooltipConfig<D>
  >;
  computeTaskBarSubviewOpts: ComputedRef<
    AsGanttPropTypes.TaskBarSubviewConfig<D>
  >;
  computeTaskBarTooltipOpts: ComputedRef<AsGanttPropTypes.TaskBarTooltipConfig>;
  computeTaskCriticalPathOpts: ComputedRef<AsGanttPropTypes.TaskCriticalPathConfig>;
  computeTaskLinkOpts: ComputedRef<AsGanttPropTypes.TaskLinkConfig>;
  computeTaskNowLineOpts: ComputedRef<AsGanttPropTypes.TaskNowLineConfig>;
  computeTaskOpts: ComputedRef<AsGanttPropTypes.TaskConfig>;
  computeTaskSplitOpts: ComputedRef<AsGanttPropTypes.TaskSplitConfig>;
  computeTaskViewOpts: ComputedRef<AsGanttPropTypes.TaskViewConfig<D>>;
  computeTaskViewScaleOpts: ComputedRef<AsGanttPropTypes.TaskViewScaleConfig>;
  computeTaskViewScales: ComputedRef<
    | AsGanttDefines.ColumnScaleConfig[]
    | AsGanttDefines.ColumnScaleType[]
    | undefined
  >;
  computeTitleField: ComputedRef<string>;
  computeTypeField: ComputedRef<string>;
  computeWeekScale: ComputedRef<
    AsGanttDefines.ColumnScaleObj | null | undefined
  >;
}

export interface AsGanttPrivateMethods extends GanttPrivateMethods {}

export interface AsGanttConstructor<D = any>
  extends AsComponentBaseOptions, AsGanttMethods {
  context: SetupContext<AsGanttEmits>;
  getComputeMaps(): AsGanttPrivateComputed;
  getRefMaps(): AsGanttPrivateRef;
  internalData: GanttInternalData;
  prefixCls: ComputedRef<string>;
  props: AsGanttProps<D>;
  reactData: GanttReactData;
  renderVN: RenderFunction;
}

export namespace AsGanttDefines {
  export interface PageChangeEventParams<D = any> {
    $gantt: AsGanttConstructor<D> | null | undefined;
    $table: AsTableConstructor<D>;
    current: number;
    pageSize: number;
  }

  export interface TaskMoveStartEventParams<
    D = any,
  > extends GanttEventParams<D> {
    $gantt: AsGanttConstructor<D>;
    endDate: Date;
    row: D;
    startDate: Date;
  }
  export interface TaskMoveDragEventParams<
    D = any,
  > extends TaskMoveStartEventParams<D> {
    linkInfo: AsGanttDefines.LinkInfoObj<D>;
    offsetSize: number;
    targetEndDate: Date;
    targetStartDate: Date;
  }
  export interface TaskMoveEndEventParams<
    D = any,
  > extends TaskMoveStartEventParams<D> {
    linkInfo: AsGanttDefines.LinkInfoObj<D>;
    offsetSize: number;
    targetEndDate: Date;
    targetStartDate: Date;
  }
  export interface TaskResizeStartEventParams<
    D = any,
  > extends GanttEventParams<D> {
    $gantt: AsGanttConstructor<D>;
    endDate: Date;
    resizeType: 'end' | 'start';
    row: D;
    startDate: Date;
  }
  export interface TaskResizeDragEventParams<
    D = any,
  > extends TaskResizeStartEventParams<D> {
    linkInfo: AsGanttDefines.LinkInfoObj<D>;
    offsetSize: number;
    targetEndDate: Date;
    targetStartDate: Date;
  }
  export interface TaskResizeEndEventParams<
    D = any,
  > extends TaskResizeStartEventParams<D> {
    linkInfo: AsGanttDefines.LinkInfoObj<D>;
    offsetSize: number;
    targetEndDate: Date;
    targetStartDate: Date;
  }

  export interface TaskLinkClickEventParams<
    D = any,
  > extends GanttEventParams<D> {
    fromRow: D;
    linkItem: AsGanttDefines.LinkConfObj;
    toRow: D;
  }
  export interface TaskLinkDblclickEventParams<
    D = any,
  > extends TaskLinkClickEventParams<D> {}
  export interface TaskLinkRemoveEventParams<
    D = any,
  > extends TaskLinkClickEventParams<D> {}

  export interface TaskViewCellClickEventParams<
    D = any,
  > extends GanttEventParams<D> {
    column: ViewColumn<D>;
    row: D;
  }
  export interface TaskViewCellDblclickEventParams<
    D = any,
  > extends TaskViewCellClickEventParams<D> {}

  export interface TaskCellClickEventParams<D = any>
    extends GanttEventParams, TaskCellClickParams<D> {}
  export interface TaskCellDblclickEventParams<
    D = any,
  > extends TaskCellClickEventParams<D> {}
  export interface TaskBarClickEventParams<D = any>
    extends GanttEventParams, TaskBarClickParams<D> {}
  export interface TaskBarDblclickEventParams<
    D = any,
  > extends TaskBarClickEventParams<D> {}

  export interface RowCacheItem<D = any> {
    oLeftSize: number;
    oWidthSize: number;
    row: D;
    rowid: string;
  }
  export interface GanttEventParams<D = any> extends AsComponentEventParams {
    $gantt: AsGanttConstructor<D>;
  }
  export interface TaskBarMouseoverParams<D = any> extends GanttEventParams {
    $rowIndex: number;
    _rowIndex: number;
    row: D;
    rowIndex: number;
    scaleType: AsGanttDefines.ColumnScaleType;
  }

  export interface TaskBarContextmenuParams<D = any> {
    $rowIndex: number;
    _rowIndex: number;
    row: D;
    rowIndex: number;
    source: string;
    type: string;
  }
  export interface TaskBarClickParams<D = any> {
    row: D;
  }
  export interface LinkConfObj<D = any> extends AsGanttPropTypes.Link<D> {
    key: string;
    leColor: string | undefined;
    leColorKey: string;
    leStatus: AsComponentStatusType | undefined;
    leType: LineType | undefined;
    leWidth: number | string | undefined;
    swArrow: boolean | undefined;
  }

  export interface LinkInfoObj<D = any> {
    allLinks: AsGanttPropTypes.Link[];
    allRows: D[];
    row: D;
    rowLinks: AsGanttPropTypes.Link[];
  }

  export interface SubviewBarStyleConfig {
    /**
     * 给任务条附加 style
     */
    style?: null | Partial<CSSStyleDeclaration>;
  }
  export interface MilestoneBarStyleConfig {
    /**
     * 给任务条附加 style
     */
    style?: null | Partial<CSSStyleDeclaration>;
  }

  export interface DefaultBarStyleConfig {
    /**
     * 任务条的背景颜色
     */
    bgColor?: string;
    /**
     * 已完成部分任务条的背景颜色
     */
    completedBgColor?: string;
    /**
     * 任务条的字体颜色
     */
    fontColor?: string;
    /**
     * 子任务视图概况任务条的背景颜色
     */
    overviewBgColor?: string;
    /**
     * 圆角
     */
    round?: boolean;
    /**
     * 给任务条附加 style
     */
    style?: null | Partial<CSSStyleDeclaration>;
  }
  export type LineType = 'dashed' | 'flowDashed' | 'solid';

  export interface LinkStyleConfig {
    /**
     * 线颜色
     */
    lineColor?: string;
    /**
     * 线状态颜色,如果需要自定义颜色使用 lineColor
     */
    lineStatus?: AsComponentStatusType;
    /**
     * 线类型
     */
    lineType?: LineType;
    /**
     * 线宽度
     */
    lineWidth?: number | string;
    /**
     * 显示箭头
     */
    showArrow?: boolean;
  }
  export interface ScaleDefaultOptions {
    /**
     * 自定义时间轴-列头单元格样式
     */
    headerCellStyle?:
      | ((
          params: AsGanttSlotTypes.TaskViewHeaderCellStyleSlotParams,
        ) => null | Partial<CSSStyleDeclaration> | void)
      | CSSStyleDeclaration;
    /**
     * 自定义插槽模板
     */
    slots?: {
      /**
       * 自定义标题
       */
      title?:
        | ((
            params: AsGanttSlotTypes.TaskViewCellTitleSlotParams,
          ) => AsComponentSlotType | AsComponentSlotType[])
        | string;
    };
    /**
     * 日期跨度间隔
     */
    step?: number;
    /**
     * 自定义时间轴-自定义标题日期格式
     */
    titleFormat?: string;
    /**
     * 自定义时间轴-列头单元格标题
     */
    titleMethod?: (
      params: AsGanttSlotTypes.TaskViewCellTitleSlotParams,
    ) => number | string;
    /**
     * 日期绑定值的格式
     */
    valueFormat?: string;
  }

  export interface ScaleWeekOptions extends ScaleDefaultOptions {
    /**
     * 设置每周的起始日期是星期几
     */
    startDay?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  }

  export interface ColumnScaleConfig
    extends ScaleDefaultOptions, ScaleWeekOptions {
    align?: AsComponentAlignType;
    type: ColumnScaleType;
  }

  export type LayoutKey = 'Bottom' | 'Gantt' | 'Pager' | 'Top';

  export interface ViewColumn<D = any> {
    childCount?: number;
    children?: ViewColumn<D>[];
    dateObj: AsGanttDefines.ScaleDateObj;
    endDateObj: AsGanttDefines.ScaleDateObj;
    field: string;
    startDateObj: AsGanttDefines.ScaleDateObj;
    title: string;
  }

  export interface ScaleDateObj {
    d: string;
    date: Date;
    dd: string;
    e: number;
    E: number;
    H: string;
    HH: string;
    M: string;
    m: string;
    MM: string;
    mm: string;
    q: number;
    s: string;
    ss: string;
    W: string;
    WW: string;
    yy: string;
    yyyy: string;
  }

  export type ColumnScaleType =
    | 'date'
    | 'day'
    | 'hour'
    | 'minute'
    | 'month'
    | 'quarter'
    | 'second'
    | 'week'
    | 'year';

  export interface ColumnScaleObj<D = any> {
    align?: string;
    headerCellStyle?:
      | ((
          params: TaskViewCellTitleSlotParams<D>,
        ) => null | Partial<CSSStyleDeclaration> | void)
      | Partial<CSSStyleDeclaration>;
    level: number;
    slots?: {
      title?:
        | ((
            params: TaskViewCellTitleSlotParams<D>,
          ) => AsComponentSlotType | AsComponentSlotType[])
        | string;
    };
    startDay?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    step?: number;
    titleFormat?: string;
    titleMethod?: (params: TaskViewCellTitleSlotParams<D>) => number | string;
    type: ColumnScaleType;
    valueFormat?: string;
  }

  export interface GroupColumn<D = any> {
    columns: ViewColumn<D>[];
    scaleItem: ColumnScaleObj<D>;
  }

  export interface TaskViewCellParams<D = any> {
    $rowIndex: number;
    column: ViewColumn<D>;
    dateObj: ScaleDateObj;
    endDateObj: ScaleDateObj;
    scaleObj: ColumnScaleObj<D>;
    source: string;
    startDateObj: ScaleDateObj;
    title: string;
    type: string;
  }

  export type TaskHeaderContextmenuParams<D = any> = TaskViewCellParams<D>;

  export type TaskViewCellTitleSlotParams<D = any> = TaskViewCellParams<D>;

  export interface TaskBodyContextmenuParams<D = any> {
    $rowIndex: number;
    _rowIndex: number;
    column?: ViewColumn<D>;
    row?: D;
    rowIndex: number;
    source: string;
    type: string;
  }

  export interface TaskCellClickParams<D = any> {
    column: ViewColumn<D>;
    row: D;
  }

  export interface TaskFooterContextmenuParams<D = any> {
    $rowIndex: number;
    column?: ViewColumn<D>;
    source: string;
    type: string;
  }

  export interface TaskViewRowStyleParams<D = any> {
    $gantt: AsGanttConstructor<D>;
    $rowIndex: number;
    _rowIndex: number;
    row: D;
    rowIndex: number;
    scaleType: ColumnScaleType;
    source: string;
    type: string;
  }

  export interface TaskViewCellStyleParams<
    D = any,
  > extends TaskViewRowStyleParams<D> {
    column: ViewColumn<D>;
    dateObj: ScaleDateObj;
    endDateObj: ScaleDateObj;
    startDateObj: ScaleDateObj;
  }
}

/**
 * 任务渲染类型
 */
export enum AsGanttTaskType {
  /**
   * 里程碑类型，该类型节点不需要结束日期
   */
  Milestone = 'milestone',
  /**
   * 子视图类型，该类型会将子任务渲染到一行，无需开始日期和结束日期
   */
  Subview = 'subview',
}
/**
 * 依赖线枚举类型
 */
export enum AsGanttDependencyType {
  /**
   * 结束后才开始，表示一个任务必须在另一个任务开始之前完成
   */
  FinishToStart = 0,
  /**
   * 开始到结束，表示从某个过程的开始到结束的整个过程
   */
  StartToFinish = 1,
  /**
   * 开始后才开始，表示一个活动结束了，另一个活动才能开始，它们之间按先后顺序进行
   */
  StartToStart = 2,
  /**
   * 完成到完成，表示一个任务必须在另一个任务完成之后才能完成
   */
  FinishToFinish = 3,
}

export namespace AsGanttPropTypes {
  export interface PagerConfig extends PaginationProps {
    enabled?: boolean;
  }
  export interface PagerOpts extends PagerConfig {}

  export interface ZoomConfig {
    escRestore?: boolean;
  }
  export interface ZoomOpts extends ZoomConfig {}

  export interface TaskViewScaleConfig {
    /**
     * 天配置
     */
    date?: AsGanttDefines.ScaleDefaultOptions;
    /**
     * 星期配置
     */
    day?: AsGanttDefines.ScaleDefaultOptions;
    /**
     * 小时配置
     */
    hour?: AsGanttDefines.ScaleDefaultOptions;
    /**
     * 分钟配置
     */
    minute?: AsGanttDefines.ScaleDefaultOptions;
    /**
     * 月配置
     */
    month?: AsGanttDefines.ScaleDefaultOptions;
    /**
     * 季度配置
     */
    quarter?: AsGanttDefines.ScaleDefaultOptions;
    /**
     * 秒配置
     */
    second?: AsGanttDefines.ScaleDefaultOptions;
    /**
     * 周配置
     */
    week?: AsGanttDefines.ScaleWeekOptions;
    /**
     * 年配置
     */
    year?: AsGanttDefines.ScaleDefaultOptions;
  }
  export interface TaskNowLineConfig {
    /**
     * 线背景颜色
     */
    bgColor?: string;
    /**
     * 字体颜色
     */
    fontColor?: string;
    /**
     * 此刻线的显示方式：start（显示到左侧）,center（显示居中），end（显示到右侧），progress（显示实际进度）
     */
    mode?: '' | 'center' | 'end' | 'progress' | 'start' | null;
    /**
     * 线宽度
     */
    width?: number | string;
  }

  export interface TaskViewConfig<D = any> {
    /**
     * 网格样式
     */
    gridding?: {
      /**
       * 左侧间距多少列
       */
      leftSpacing?: number;
      /**
       * 右侧间距多少列
       */
      rightSpacing?: number;
    };
    /**
     * 日期轴配置项
     */
    scales?:
      | AsGanttDefines.ColumnScaleConfig[]
      | AsGanttDefines.ColumnScaleType[];
    /**
     * 高亮此刻线
     */
    showNowLine?: boolean;
    /**
     * 表格样式
     */
    tableStyle?: {
      /**
       * 边框
       */
      border?: AsTablePropTypes.Border;
      maxWidth?: number | string;
      minWidth?: number | string;
      /**
       * 宽度
       */
      width?: number | string;
    };
    /**
     * 任务视图样式
     */
    viewStyle?: {
      /**
       * 边框
       */
      border?: AsTablePropTypes.Border;
      /**
       * 给单元格附加 className
       */
      cellClassName?:
        | ((params: {
            $rowIndex: number;
            _rowIndex: number;
            column?: AsGanttDefines.ViewColumn<D>;
            dateObj: AsGanttDefines.ScaleDateObj;
            endDateObj: AsGanttDefines.ScaleDateObj;
            row: D;
            rowIndex: number;
            scaleType: AsGanttDefines.ColumnScaleType;
            source: string;
            startDateObj: AsGanttDefines.ScaleDateObj;
            type: string;
          }) =>
            | null
            | string
            | void
            | { [key: string]: boolean | null | undefined })
        | string;
      /**
       * 单元格样式
       */
      cellStyle?:
        | ((params: {
            $rowIndex: number;
            _rowIndex: number;
            column?: AsGanttDefines.ViewColumn<D>;
            dateObj: AsGanttDefines.ScaleDateObj;
            endDateObj: AsGanttDefines.ScaleDateObj;
            row: D;
            rowIndex: number;
            scaleType: AsGanttDefines.ColumnScaleType;
            source: string;
            startDateObj: AsGanttDefines.ScaleDateObj;
            type: string;
          }) => null | Partial<CSSStyleDeclaration> | void)
        | Partial<CSSStyleDeclaration>;
      /**
       * 单元格宽度
       */
      cellWidth?: number | string;
      /**
       * 给行附加 className
       */
      rowClassName?:
        | ((params: {
            $rowIndex: number;
            _rowIndex: number;
            row: D;
            rowIndex: number;
            scaleType: AsGanttDefines.ColumnScaleType;
            source: string;
            type: string;
          }) =>
            | null
            | string
            | void
            | { [key: string]: boolean | null | undefined })
        | string;
      /**
       * 行样式
       */
      rowStyle?:
        | ((params: {
            $rowIndex: number;
            _rowIndex: number;
            row: D;
            rowIndex: number;
            scaleType: AsGanttDefines.ColumnScaleType;
            source: string;
            type: string;
          }) => null | Partial<CSSStyleDeclaration> | void)
        | Partial<CSSStyleDeclaration>;
    };
  }

  export interface TaskLinkConfig<D = any>
    extends AsGanttDefines.LinkStyleConfig {
    /**
     * 依赖线删除之后的方法
     */
    afterRemoveMethod?(params: {
      $gantt: AsGanttConstructor<D>;
      fromRow: D;
      linkItem: AsGanttDefines.LinkConfObj;
      toRow: D;
    }): void;
    /**
     * 依赖线被删除之前的方法，可以通过返回 false 阻止删除
     */
    beforeRemoveMethod?(params: {
      $gantt: AsGanttConstructor<D>;
      fromRow: D;
      linkItem: AsGanttDefines.LinkConfObj;
      toRow: D;
    }): boolean | Promise<boolean>;
    /**
     * 拖拽依赖线创建结束时的方法，该方法的返回值用来决定是否允依赖线许被创建
     */
    createEndMethod?(params: {
      $gantt: AsGanttConstructor<D>;
      fromPoint: 'end' | 'start';
      fromRow: D;
      toPoint: 'end' | 'start';
      toRow: D;
    }): boolean | Promise<boolean>;
    /**
     * 自定义拖拽结束时依赖线创建被赋值的方法
     */
    createSetMethod?(params: {
      $gantt: AsGanttConstructor<D>;
      fromPoint: 'end' | 'start';
      fromRow: D;
      link: {
        from: string;
        to: string;
        type: AsGanttDependencyType;
      };
      toPoint: 'end' | 'start';
      toRow: D;
    }): void;
    /**
     * 拖拽开始时是否允许依赖线创建的方法，该方法的返回值用来决定是否允许被拖拽
     */
    createStartMethod?(params: {
      $gantt: AsGanttConstructor<D>;
      fromPoint: 'end' | 'start';
      fromRow: D;
    }): boolean;
    /**
     * 是否启用
     */
    enabled?: boolean;
    /**
     * 当鼠标点击依赖线时，是否要高亮当前依赖线
     */
    isCurrent?: boolean;
    /**
     * 是否允许双击依赖线删除
     */
    isDblclickToRemove?: boolean;
    /**
     * 当鼠标移到依赖线时，是否要高亮当前依赖线
     */
    isHover?: boolean;
  }
  export interface TaskCriticalPathConfig {
    /**
     * 线颜色
     */
    lineColor?: string;
    /**
     * 线类型
     */
    lineType?: AsGanttDefines.LineType;
    /**
     * 线宽度
     */
    lineWidth?: number | string;
    /**
     * 是否高亮关键任务条
     */
    // highlightTasks?: boolean
    /**
     * 是否高亮关键依赖线
     */
    // highlightLinks?: boolean
  }

  /**
   * 里程碑类型配置项
   */
  export interface TaskBarMilestoneConfig<D = any> {
    /**
     * 里程碑任务条样式
     */
    barStyle?:
      | ((params: {
          $rowIndex: number;
          _rowIndex: number;
          row: D;
          rowIndex: number;
          scaleType: AsGanttDefines.ColumnScaleType;
          source: string;
          type: string;
        }) => AsGanttDefines.MilestoneBarStyleConfig | null | undefined | void)
      | AsGanttDefines.MilestoneBarStyleConfig;
    /**
     * 自定义图标
     */
    icon?:
      | ((params: { $gantt: AsGanttConstructor<D>; row: D }) => string)
      | string;
    /**
     * 图标状态颜色
     */
    iconStatus?:
      | ((params: {
          $gantt: AsGanttConstructor<D>;
          row: D;
        }) => AsComponentStatusType)
      | AsComponentStatusType;
    /**
     * 自定义图标样式
     */
    iconStyle?:
      | ((params: {
          $gantt: AsGanttConstructor<D>;
          row: D;
        }) => null | Partial<CSSStyleDeclaration> | void)
      | CSSStyleDeclaration;
    /**
     * 是否显示图标
     */
    showIcon?: boolean;
  }

  /**
   * 子视图类型配置项
   */
  export interface TaskBarSubviewConfig<D = any> {
    /**
     * 子视图任务条样式
     */
    barStyle?:
      | ((params: {
          $rowIndex: number;
          _rowIndex: number;
          row: D;
          rowIndex: number;
          scaleType: AsGanttDefines.ColumnScaleType;
          source: string;
          type: string;
        }) => AsGanttDefines.SubviewBarStyleConfig | null | undefined | void)
      | AsGanttDefines.SubviewBarStyleConfig;
    /**
     * 是否启用
     */
    enabled?: boolean;
    /**
     * 是否显示任务总览
     */
    showOverview?: boolean;
  }

  export interface TaskBarResizeConfig<D = any> {
    /**
     * 是否允许拖拽调整任务条结束日期
     */
    allowEnd?: boolean;
    /**
     * 是否允许拖拽调整任务起始日期
     */
    allowStart?: boolean;
    /**
     * 拖拽调整任务自动根据依赖线的紧前紧后关系来限制可拖拽日期范围
     */
    isLimitByLink?: boolean;
    /**
     * 拖拽调整任务后自动更新依赖线关联任务的日期
     */
    isSyncLinkTask?: boolean;
    /**
     * 可拖拽的最小宽度大小
     */
    minWidthSize?: number;
    /**
     * 拖拽模式
     */
    mode?: '' | 'default' | 'progress' | 'scale' | null;
    /**
     * 拖拽结束时是否允许行拖拽调整任务日期的方法，该方法的返回值用来决定是否允许被拖拽调整日期范围
     */
    resizeEndMethod?(params: {
      $gantt: AsGanttConstructor<D>;
      endDate: Date;
      linkInfo: AsGanttDefines.LinkInfoObj<D>;
      offsetSize: number;
      resizeType: 'end' | 'start';
      row: D;
      startDate: Date;
      targetEndDate: Date;
      targetStartDate: Date;
    }): boolean | Promise<boolean>;
    /**
     * 自定义拖拽结束时赋值的方法
     */
    resizeSetMethod?(params: {
      $gantt: AsGanttConstructor<D>;
      endDate: Date;
      endValue: any;
      linkInfo: AsGanttDefines.LinkInfoObj<D>;
      offsetSize: number;
      resizeType: 'end' | 'start';
      row: D;
      startDate: Date;
      startValue: any;
      targetEndDate: Date;
      targetStartDate: Date;
    }): void;
    /**
     * 拖拽开始时是否允许行拖拽调整任务日期的方法，该方法的返回值用来决定是否允许被拖拽
     */
    resizeStartMethod?(params: {
      $gantt: AsGanttConstructor<D>;
      endDate: Date;
      linkInfo: AsGanttDefines.LinkInfoObj<D>;
      resizeType: 'end' | 'start';
      row: D;
      startDate: Date;
    }): boolean;
    /**
     * 显示 Tooltip 提示
     */
    showTooltip?: boolean;
  }

  export interface TaskBarResizeTooltipConfig<D = any> extends Omit<
    AsSharedTooltipProps,
    'appendTo' | 'content' | 'transfer'
  > {
    /**
     * 自定义内容
     */
    contentMethod?: (params: {
      $gantt: AsGanttConstructor<D>;
      endDate: Date;
      linkInfo: AsGanttDefines.LinkInfoObj<D>;
      offsetSize: number;
      resizeType: 'end' | 'start';
      row: D;
      startDate: Date;
      targetEndDate: Date;
      targetStartDate: Date;
    }) => null | number | string | undefined;
  }

  export interface TaskBarMoveConfig<D = any> {
    /**
     * 拖拽移动任务自动根据依赖线的紧前紧后关系来限制可拖拽日期范围
     */
    isLimitByLink?: boolean;
    /**
     * 拖拽移动任务后自动更新依赖线关联任务的日期
     */
    isSyncLinkTask?: boolean;
    /**
     * 拖拽模式
     */
    mode?: '' | 'default' | 'progress' | 'scale' | null;
    /**
     * 拖拽移动任务日期结束时的方法，该方法的返回值用来决定是否允许被拖拽移动到指定日期
     */
    moveEndMethod?(params: {
      $gantt: AsGanttConstructor<D>;
      endDate: Date;
      linkInfo: AsGanttDefines.LinkInfoObj<D>;
      offsetSize: number;
      row: D;
      startDate: Date;
      targetEndDate: Date;
      targetStartDate: Date;
    }): boolean | Promise<boolean>;
    /**
     * 自定义拖拽结束时任务日期被赋值的方法
     */
    moveSetMethod?(params: {
      $gantt: AsGanttConstructor<D>;
      endDate: Date;
      endValue: any;
      linkInfo: AsGanttDefines.LinkInfoObj<D>;
      offsetSize: number;
      row: D;
      startDate: Date;
      startValue: any;
      targetEndDate: Date;
      targetStartDate: Date;
    }): void;
    /**
     * 拖拽开始时是否允许行拖拽移动任务日期的方法，该方法的返回值用来决定是否允许被拖拽
     */
    moveStartMethod?(params: {
      $gantt: AsGanttConstructor<D>;
      endDate: Date;
      linkInfo: AsGanttDefines.LinkInfoObj<D>;
      row: D;
      startDate: Date;
    }): boolean;
    /**
     * 显示 Tooltip 提示
     */
    showTooltip?: boolean;
  }

  export interface TaskBarMoveTooltipConfig<D = any> extends Omit<
    AsSharedTooltipProps,
    'appendTo' | 'content' | 'transfer'
  > {
    /**
     * 自定义内容
     */
    contentMethod?: (params: {
      $gantt: AsGanttConstructor<D>;
      endDate: Date;
      linkInfo: AsGanttDefines.LinkInfoObj<D>;
      offsetSize: number;
      row: D;
      startDate: Date;
      targetEndDate: Date;
      targetStartDate: Date;
    }) => null | number | string | undefined;
  }
  export interface TaskBarConfig<D = any> {
    /**
     * 任务条样式
     */
    barStyle?:
      | ((params: {
          $gantt: AsGanttConstructor<D>;
          $rowIndex: number;
          _rowIndex: number;
          row: D;
          rowIndex: number;
          scaleType: AsGanttDefines.ColumnScaleType;
          source: string;
          type: string;
        }) => AsGanttDefines.DefaultBarStyleConfig | null | undefined | void)
      | AsGanttDefines.DefaultBarStyleConfig;
    /**
     * 自定义任务条内容方法
     */
    contentMethod?(params: {
      progress?: number | string;
      row: D;
      scaleType: AsGanttDefines.ColumnScaleType;
      title: string;
    }): number | string;
    /**
     * 是否允许自定义创建依赖线
     */
    linkCreatable?: boolean;
    /**
     * 是否启用拖拽移动日期
     */
    moveable?: boolean;
    /**
     * 是否启用拖拽调整日期
     */
    resizable?: boolean;
    /**
     * 是否在任务条显示内容
     */
    showContent?: boolean;
    /**
     * 是否显示关键路径
     */
    showCriticalPath?: boolean;
    /**
     * 是否显示进度条
     */
    showProgress?: boolean;
    /**
     * 是否在任务条显示提示信息
     */
    showTooltip?: boolean;
  }

  export interface Link<D = any> extends AsGanttDefines.LinkStyleConfig {
    /**
     * 从指定行开始线连接
     */
    from: D | number | string;
    /**
     * 到目标行结束线连接
     */
    to: D | number | string;
    /**
     * 线类型 (0 = FinishToStart), (1 = StartToFinish), (2 = StartToStart), (3 = FinishToFinish)
     */
    type: AsGanttDependencyType;
  }
  export type Links<D = any> = Link<D>[];
  export interface TaskConfig {
    /**
     * 自定义解析日期的格式 yyyy-MM-dd HH:mm:ss
     */
    dateFormat?: string;
    /**
     * 结束日期的字段名
     */
    endField?: string;
    /**
     * 进度的字段名
     */
    progressField?: string;
    /**
     * 开始日期的字段名
     */
    startField?: string;
    /**
     * 标题的字段名
     */
    titleField?: string;
    /**
     * 任务类型
     */
    typeField?: string;
  }

  export type Column<D = any> = AsTableDefines.ColumnOptions<D>;
  export type Columns<D = any> = Column<D>[];

  export interface TaskBarTooltipConfig<D = any> {
    contentMethod?(params: {
      $gantt: AsGanttConstructor<D>;
      $rowIndex: number;
      _rowIndex: number;
      row: D;
      rowIndex: number;
      scaleType: AsGanttDefines.ColumnScaleType;
    }): null | string | void;
    enterable?: AsSharedTooltipPropTypes.Enterable;
    enterDelay?: AsSharedTooltipPropTypes.EnterDelay;
    height?: AsSharedTooltipPropTypes.Height;
    leaveDelay?: AsSharedTooltipPropTypes.LeaveDelay;
    maxHeight?: AsSharedTooltipPropTypes.MaxHeight;
    maxWidth?: AsSharedTooltipPropTypes.MaxWidth;
    minHeight?: AsSharedTooltipPropTypes.MinHeight;
    minWidth?: AsSharedTooltipPropTypes.MinWidth;
    useHtml?: AsSharedTooltipPropTypes.UseHtml;
    width?: AsSharedTooltipPropTypes.Width;
  }
  export interface TaskSplitConfig {
    /**
     * 是否显示折叠动画
     */
    animation?: boolean;
    /**
     * 是否自动隐藏折叠按钮
     */
    autoHideCollapseButton?: boolean;
    /**
     * 是否启用
     */
    enabled?: boolean;
    /**
     * 是否允许拖拽调整视图宽度
     */
    resize?: boolean;
    /**
     * 是否显示左侧表格的折叠按钮
     */
    showCollapseTableButton?: boolean;
    /**
     * 是否显示右侧任务的折叠按钮
     */
    showCollapseTaskButton?: boolean;
  }

  export interface TaskViewConfig<D = any> {
    /**
     * 网格样式
     */
    gridding?: {
      /**
       * 左侧间距多少列
       */
      leftSpacing?: number;
      /**
       * 右侧间距多少列
       */
      rightSpacing?: number;
    };
    /**
     * 日期轴配置项
     */
    scales?:
      | AsGanttDefines.ColumnScaleConfig[]
      | AsGanttDefines.ColumnScaleType[];
    /**
     * 高亮此刻线
     */
    showNowLine?: boolean;
    /**
     * 表格样式
     */
    tableStyle?: {
      /**
       * 边框
       */
      border?: AsTablePropTypes.Border;
      maxWidth?: number | string;
      minWidth?: number | string;
      /**
       * 宽度
       */
      width?: number | string;
    };
    /**
     * 任务视图样式
     */
    viewStyle?: {
      /**
       * 边框
       */
      border?: AsTablePropTypes.Border;
      /**
       * 给单元格附加 className
       */
      cellClassName?:
        | ((params: {
            $rowIndex: number;
            _rowIndex: number;
            column?: AsGanttDefines.ViewColumn<D>;
            dateObj: AsGanttDefines.ScaleDateObj;
            endDateObj: AsGanttDefines.ScaleDateObj;
            row: D;
            rowIndex: number;
            scaleType: AsGanttDefines.ColumnScaleType;
            source: string;
            startDateObj: AsGanttDefines.ScaleDateObj;
            type: string;
          }) =>
            | null
            | string
            | void
            | { [key: string]: boolean | null | undefined })
        | string;
      /**
       * 单元格样式
       */
      cellStyle?:
        | ((params: {
            $rowIndex: number;
            _rowIndex: number;
            column?: AsGanttDefines.ViewColumn<D>;
            dateObj: AsGanttDefines.ScaleDateObj;
            endDateObj: AsGanttDefines.ScaleDateObj;
            row: D;
            rowIndex: number;
            scaleType: AsGanttDefines.ColumnScaleType;
            source: string;
            startDateObj: AsGanttDefines.ScaleDateObj;
            type: string;
          }) => null | Partial<CSSStyleDeclaration> | void)
        | Partial<CSSStyleDeclaration>;
      /**
       * 单元格宽度
       */
      cellWidth?: number | string;
      /**
       * 给行附加 className
       */
      rowClassName?:
        | ((params: {
            $rowIndex: number;
            _rowIndex: number;
            row: D;
            rowIndex: number;
            scaleType: AsGanttDefines.ColumnScaleType;
            source: string;
            type: string;
          }) =>
            | null
            | string
            | void
            | { [key: string]: boolean | null | undefined })
        | string;
      /**
       * 行样式
       */
      rowStyle?:
        | ((params: {
            $rowIndex: number;
            _rowIndex: number;
            row: D;
            rowIndex: number;
            scaleType: AsGanttDefines.ColumnScaleType;
            source: string;
            type: string;
          }) => null | Partial<CSSStyleDeclaration> | void)
        | Partial<CSSStyleDeclaration>;
    };
  }

  export type Layouts =
    | AsGanttDefines.LayoutKey[]
    | AsGanttDefines.LayoutKey[][];
}

export namespace AsGanttSlotTypes {
  export interface PagerSlotParams<D = any> extends BaseSlotParams<D> {}
  export interface BottomSlotParams<D = any> extends BaseSlotParams<D> {}
  export interface BaseSlotParams<D = any> {
    $gantt: AsGanttConstructor<D> | null | undefined;
    $table: AsTableConstructor<D>;
  }
  export interface RightSlotParams<D = any> extends BaseSlotParams<D> {}
  export interface LeftSlotParams<D = any> extends BaseSlotParams<D> {}
  export interface TopSlotParams<D = any> extends BaseSlotParams<D> {}
  export interface EmptySlotParams<D = any> extends BaseSlotParams<D> {}
  export interface LoadingSlotParams<D = any> extends BaseSlotParams<D> {}
  export interface RowDragIconSlotParams<
    D = any,
  > extends AsTableSlotTypes.RowDragIconSlotParams<D> {}
  export interface ColumnDragIconSlotParams<
    D = any,
  > extends AsTableSlotTypes.ColumnDragIconSlotParams<D> {}

  export interface DefaultSlotParams<D = any> {
    $gantt: AsGanttConstructor<D>;
  }

  export interface TaskBarSlotParams<D = any> {
    row: D;
  }

  export interface TaskBarOverviewSlotParams<D = any> {
    row: D;
  }

  export interface TaskViewCellTitleSlotParams {
    $rowIndex: number;
    dateObj: AsGanttDefines.ScaleDateObj;
    endDateObj: AsGanttDefines.ScaleDateObj;
    scaleObj: AsGanttDefines.ColumnScaleObj;
    startDateObj: AsGanttDefines.ScaleDateObj;
    title: number | string;
  }
  export interface TaskViewHeaderCellStyleSlotParams extends TaskViewCellTitleSlotParams {}

  export interface TaskBarTooltipSlotParams<D = any> {
    $rowIndex: number;
    _rowIndex: number;
    row: D;
    rowIndex: number;
    tooltipContent: string;
  }

  export interface TaskTaskNowLineSlotParams {}
}

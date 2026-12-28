import type { SlotsType, VNode } from 'vue';

import type { AsSharedTooltipInstance } from '..';
import type { AsComponentStyleType } from '../table/types/common';
import type {
  AsTableConstructor,
  AsTableEventProps,
  AsTableMethods,
  AsTablePrivateMethods,
  ValueOf,
} from '../table/types/table';
import type {
  AsGanttConstructor,
  AsGanttDefines,
  AsGanttEmits,
  AsGanttListeners,
  AsGanttPrivateComputed,
  AsGanttPrivateMethods,
  AsGanttPrivateRef,
  AsGanttProps,
  AsGanttPropTypes,
  AsGanttSlots,
  GanttInternalData,
  GanttMethods,
  GanttPrivateMethods,
  GanttReactData,
} from './types/gantt';
import type {
  AsGanttViewInstance,
  AsGanttViewPrivateMethods,
} from './types/gantt-view';

import {
  computed,
  createCommentVNode,
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUnmounted,
  provide,
  reactive,
  ref,
  watch,
} from 'vue';

import { ArvinStudio } from '@arvin-studio/core';
import { LeftOutlined, RightOutlined } from '@arvin-studio/icons';
import {
  assign,
  camelCase,
  clsx,
  each,
  eachTree,
  eqNull,
  findIndexOf,
  floor,
  get,
  isArray,
  isFunction,
  isNumber,
  isObject,
  isString,
  keys,
  last,
  merge,
  orderBy,
  toNumber,
  toStringDate,
  uniqueId,
} from '@arvin-studio/kit';

import {
  addClass,
  getDomNode,
  getOffsetHeight,
  getPaddingTopBottomSize,
  hasClass,
  removeClass,
  toCssUnit,
} from '../_util/dom';
import useLog from '../_util/logger';
import { getSlotVNs } from '../_util/vn';
import { useComponentBaseConfig } from '../config-provider/context';
import { useSize } from '../config-provider/hooks/useSize';
import Pagination from '../pagination';
import Table from '../table';
import {
  formatText,
  getDefaultConfig,
  hasEnableConf,
  isEnableConf,
} from '../table/util';
import SharedTooltip from '../tooltip/SharedTooltip';
import { getLastZIndex, nextZIndex } from '../tooltip/util';
import { config } from './config';
import GanttViewComponent from './gantt-view';
import useStyle from './style';
import { tableComponeEmits } from './table-emits';
import { tableComponentPropKeys } from './table-props';
import { getRefElem } from './util';

const { hooks, useFns, globalEvents, GLOBAL_EVENT_KEYS, createEvent } =
  ArvinStudio;
const defaultLayouts: AsGanttPropTypes.Layouts = [
  [],
  ['Top', 'Gantt', 'Bottom', 'Pager'],
];

const defaults = {
  size: 'medium',
  showHeader: true,
  autoResize: true,
} as AsGanttProps;

function createInternalData(): GanttInternalData {
  return {
    linkFromConfMaps: {},
    linkToConfMaps: {},
    linkUniqueMaps: {},
    resizeTableWidth: 0,
    // barTipTimeout: null,
    // dragBarRow: null,
    // dragLineRow: null,
    dragLinkToStore: {
      rowid: null,
      type: 0,
    },
    // 关键路径
    criticalRowList: [],
    criticalRowMaps: new Map(),
    criticalLinkKeyMaps: new Map(),
  };
}

function createReactData(): GanttReactData {
  return {
    tablePage: {
      total: 0,
      pageSize: 10,
      current: 1,
    },
    tableLoading: false,
    // 是否存在纵向滚动条
    overflowY: false,
    // 是否存在横向滚动条
    overflowX: false,
    // 纵向滚动条的宽度
    scrollbarWidth: 0,
    // 横向滚动条的高度
    scrollbarHeight: 0,
    isZMax: false,
    footerData: [],
    tZindex: 0,
    showLeftView: true,
    showRightView: true,
    taskScaleList: [],

    barTipStore: {
      row: null,
      content: '',
      visible: false,
      params: null,
    },

    dragLinkFromStore: {
      rowid: null,
      type: 0,
    },
    activeBarRowid: null,
    activeLink: null,
    isActiveCeLe: false,
    linkList: [],

    showSplitAnimat: false,

    nowTime: 0,
    currLeftSpacing: 0,
    currRightSpacing: 0,

    // 关键路径
    criticalLinks: [],
    criticalRowIds: [],
    criticalPathFlag: 0,
  };
}

const tableComponentMethodKeys: (keyof AsTableMethods)[] = [
  'clearAll',
  'updateData',
  'loadData',
  'reloadData',
  'reloadRow',
  'loadColumn',
  'reloadColumn',
  'getRowNode',
  'getColumnNode',
  'getRowIndex',
  'getVTRowIndex',
  'getVMRowIndex',
  'getColumnIndex',
  'getVTColumnIndex',
  'getVMColumnIndex',
  'setRow',
  'createData',
  'createRow',
  'revertData',
  'clearData',
  'isRemoveByRow',
  'isInsertByRow',
  'isUpdateByRow',
  'getColumns',
  'getColumnById',
  'getColumnByField',
  'getTableColumn',
  'getFullColumns',
  'getData',
  'getCheckboxRecords',
  'getTreeRowChildren',
  'getTreeRowLevel',
  'getTreeParentRow',
  'getRowSeq',
  'getRowById',
  'getRowid',
  'getTableData',
  'getFullData',
  'setColumnFixed',
  'clearColumnFixed',
  'setColumnWidth',
  'getColumnWidth',
  'recalcRowHeight',
  'setRowHeightConf',
  'getRowHeightConf',
  'setRowHeight',
  'getRowHeight',
  'hideColumn',
  'showColumn',
  'refreshColumn',
  'refreshScroll',
  'recalculate',
  'closeTooltip',
  'isAllCheckboxChecked',
  'isAllCheckboxIndeterminate',
  'getCheckboxIndeterminateRecords',
  'setCheckboxRow',
  'isCheckedByCheckboxRow',
  'isCheckedByCheckboxRowKey',
  'isIndeterminateByCheckboxRow',
  'isIndeterminateByCheckboxRowKey',
  'toggleCheckboxRow',
  'setAllCheckboxRow',
  'getRadioReserveRecord',
  'clearRadioReserve',
  'getCheckboxReserveRecords',
  'clearCheckboxReserve',
  'toggleAllCheckboxRow',
  'clearCheckboxRow',
  'setCurrentRow',
  'isCheckedByRadioRow',
  'isCheckedByRadioRowKey',
  'setRadioRow',
  'setRadioRowKey',
  'clearCurrentRow',
  'clearRadioRow',
  'getCurrentRecord',
  'getRadioRecord',
  'getCurrentColumn',
  'setCurrentColumn',
  'clearCurrentColumn',
  'setPendingRow',
  'togglePendingRow',
  'isPendingByRow',
  'getPendingRecords',
  'clearPendingRow',
  'setFilterByEvent',
  'sort',
  'setSort',
  'setSortByEvent',
  'clearSort',
  'clearSortByEvent',
  'isSort',
  'getSortColumns',
  'closeFilter',
  'clearFilterByEvent',
  'isActiveFilterByColumn',
  'isRowExpandLoaded',
  'clearRowExpandLoaded',
  'reloadRowExpand',
  'toggleRowExpand',
  'setAllRowExpand',
  'setRowExpand',
  'isRowExpandByRow',
  'clearRowExpand',
  'clearRowExpandReserve',
  'getRowExpandRecords',
  'getTreeExpandRecords',
  'isTreeExpandLoaded',
  'clearTreeExpandLoaded',
  'reloadTreeExpand',
  'toggleTreeExpand',
  'setAllTreeExpand',
  'setTreeExpand',
  'isTreeExpandByRow',
  'clearTreeExpand',
  'clearTreeExpandReserve',
  'scrollTo',
  'scrollToStartRow',
  'scrollToEndRow',
  'scrollToRow',
  'scrollToStartColumn',
  'scrollToEndColumn',
  'scrollToColumn',
  'clearScroll',
  'updateFooter',
  'updateStatus',
  'setMergeCells',
  'removeInsertRow',
  'removeMergeCells',
  'getMergeCells',
  'clearMergeCells',
  'setMergeFooterItems',
  'removeMergeFooterItems',
  'getMergeFooterItems',
  'clearMergeFooterItems',
  'getCustomStoreData',
  'setRowGroupExpand',
  'setRowGroupExpandByField',
  'setAllRowGroupExpand',
  'clearRowGroupExpand',
  'isAggregateRecord',
  'isAggregateExpandByRow',
  'getAggregateContentByRow',
  'getAggregateRowChildren',
  'setRowGroups',
  'clearRowGroups',
  'openTooltip',
  'moveColumnTo',
  'moveRowTo',
  'getCellLabel',
  'undo',
  'redo',
  'getCellElement',
  'focus',
  'blur',
];

const viewTypeLevelMaps = {
  year: 19,
  quarter: 17,
  month: 15,
  week: 13,
  day: 11,
  date: 9,
  hour: 7,
  minute: 5,
  second: 3,
};
function getViewTypeLevel(type: AsGanttDefines.ColumnScaleType) {
  return viewTypeLevelMaps[type || 'date'] || viewTypeLevelMaps.date;
}
/**
 * 甘特图壳子
 *
 * 结构：左侧表格视图 + 分割条 + 右侧任务视图。
 * 任务条、依赖线、拖拽等具体渲染与交互由后续实现。
 */
export const Gantt = defineComponent<
  AsGanttProps,
  AsGanttListeners,
  string,
  SlotsType<AsGanttSlots>
>(
  (props = defaults, context) => {
    const { slots, emit } = context;
    const log = useLog('Gantt');

    const {
      prefixCls,
      layouts: cLayouts,
      taskViewConfig: cTaskViewConfig,
      scrollbarConfig: cScrollbarConfig,
      taskSplitConfig: cTaskSplitConfig,
      taskBarTooltipConfig: cTaskBarTooltipConfig,
      taskConfig: cTaskConfig,
      taskViewScaleConfig: cTaskViewScaleConfig,
      taskNowLineConfig: cTaskNowLineConfig,
      taskBarConfig: cTaskBarConfig,
      taskBarMoveConfig: cTaskBarMoveConfig,
      taskBarMoveTooltipConfig: cTaskBarMoveTooltipConfig,
      taskBarResizeConfig: cTaskBarResizeConfig,
      taskBarResizeTooltipConfig: cTaskBarResizeTooltipConfig,
      taskBarMilestoneConfig: cTaskBarMilestoneConfig,
      taskCriticalPathConfig: cTaskCriticalPathConfig,
      taskBarSubviewConfig: cTaskBarSubviewConfig,
      taskLinkConfig: cTaskLinkConfig,
      zoomConfig: cZoomConfig,
      pagerConfig: cPagerConfig,
    } = useComponentBaseConfig('gantt', props, [
      'layouts',
      'taskViewConfig',
      'scrollbarConfig',
      'taskSplitConfig',
      'taskBarTooltipConfig',
      'taskConfig',
      'taskViewScaleConfig',
      'taskNowLineConfig',
      'taskBarConfig',
      'taskBarMoveConfig',
      'taskBarMoveTooltipConfig',
      'taskBarResizeConfig',
      'taskBarResizeTooltipConfig',
      'taskBarMilestoneConfig',
      'taskCriticalPathConfig',
      'taskBarSubviewConfig',
      'taskLinkConfig',
      'zoomConfig',
      'pagerConfig',
    ]);

    const [hashId, cssVarCls] = useStyle(prefixCls);
    const xID = uniqueId();

    const computeSize = useSize(computed(() => props.size ?? 'medium'));
    const { computeIsVScrollbar } = useFns.useVScrollbar(props);

    const reactData = reactive(createReactData());

    const internalData = createInternalData();

    const refElem = ref<HTMLDivElement>();
    const refTable = ref<AsTableConstructor & AsTablePrivateMethods>();
    const refGanttContainerElem = ref<HTMLDivElement>();
    const refClassifyWrapperElem = ref<HTMLDivElement>();
    const refGanttView = ref<AsGanttViewInstance & AsGanttViewPrivateMethods>();

    const refPopupContainerElem = ref<HTMLDivElement>();
    const refTableWrapper = ref<HTMLDivElement>();
    const refTopWrapper = ref<HTMLDivElement>();
    const refBottomWrapper = ref<HTMLDivElement>();
    const refGanttWrapper = ref<HTMLDivElement>();
    const refPagerWrapper = ref<HTMLDivElement>();

    const refTooltip = ref<AsSharedTooltipInstance>();

    const refResizableSplitTip = ref<HTMLDivElement>();

    const extendTableMethods = <T,>(methodKeys: T[]) => {
      const funcs: any = {};
      methodKeys.forEach((name) => {
        funcs[name] = (...args: any[]) => {
          const $asTable: any = refTable.value;
          if ($asTable && $asTable[name]) {
            return $asTable[name](...args);
          }
        };
      });
      return funcs;
    };

    const ganttExtendTableMethods = extendTableMethods(
      tableComponentMethodKeys,
    ) as AsTableMethods;

    const computePagerOpts = computed(() => {
      return Object.assign(
        {},
        config.gantt.pagerConfig,
        cPagerConfig.value,
        props.pagerConfig,
      );
    });

    const computeZoomOpts = computed(() => {
      return Object.assign({}, cZoomConfig.value, props.zoomConfig);
    });

    const computeTaskOpts = computed(() => {
      return Object.assign({}, cTaskConfig.value, props.taskConfig);
    });

    const computeTaskViewScaleOpts = computed(() => {
      return merge(
        {},
        config.gantt.taskViewScaleConfig,
        cTaskViewScaleConfig.value,
        props.taskViewScaleConfig,
      );
    });

    const computeTaskNowLineOpts = computed(() => {
      return Object.assign(
        {},
        cTaskNowLineConfig.value,
        props.taskNowLineConfig,
      );
    });

    const computeTaskViewOpts = computed(() => {
      return Object.assign(
        {},
        config.gantt.taskViewConfig,
        cTaskViewConfig.value,
        props.taskViewConfig,
      );
    });

    const computeTaskBarOpts = computed(() => {
      return Object.assign({}, cTaskBarConfig.value, props.taskBarConfig);
    });

    const computeTaskBarMoveOpts = computed(() => {
      return Object.assign(
        {},
        config.gantt.taskBarMoveConfig,
        cTaskBarMoveConfig.value,
        props.taskBarMoveConfig,
      );
    });

    const computeTaskBarMoveTooltipOpts = computed(() => {
      return Object.assign(
        {},
        config.gantt.taskBarMoveTooltipConfig,
        cTaskBarMoveTooltipConfig.value,
        props.taskBarMoveTooltipConfig,
      );
    });

    const computeTaskBarResizeOpts = computed(() => {
      return Object.assign(
        {},
        config.gantt.taskBarResizeConfig,
        cTaskBarResizeConfig.value,
        props.taskBarResizeConfig,
      );
    });

    const computeTaskBarResizeTooltipOpts = computed(() => {
      return Object.assign(
        {},
        config.gantt.taskBarResizeTooltipConfig,
        cTaskBarResizeTooltipConfig.value,
        props.taskBarResizeTooltipConfig,
      );
    });

    const computeTaskSplitOpts = computed(() => {
      return Object.assign(
        {},
        config.gantt.taskSplitConfig,
        cTaskSplitConfig.value,
        props.taskSplitConfig,
      );
    });

    const computeTaskBarMilestoneOpts = computed(() => {
      return Object.assign(
        {},
        cTaskBarMilestoneConfig.value,
        props.taskBarMilestoneConfig,
      );
    });

    const computeTaskCriticalPathOpts = computed(() => {
      return Object.assign(
        {},
        cTaskCriticalPathConfig.value,
        props.taskCriticalPathConfig,
      );
    });

    const computeTaskBarSubviewOpts = computed(() => {
      return Object.assign(
        {},
        config.gantt.taskBarSubviewConfig,
        cTaskBarSubviewConfig.value,
        props.taskBarSubviewConfig,
      );
    });

    const computeTaskBarTooltipOpts = computed(() => {
      return Object.assign(
        {},
        config.gantt.taskBarTooltipConfig,
        cTaskBarTooltipConfig.value,
        props.taskBarTooltipConfig,
      );
    });

    const computeTaskLinkOpts = computed(() => {
      return Object.assign(
        {},
        config.gantt.taskLinkConfig,
        cTaskLinkConfig.value,
        props.taskLinkConfig,
      );
    });

    const computeDateFormat = computed(() => {
      const taskOpts = computeTaskOpts.value;
      const { dateFormat } = taskOpts;
      return dateFormat || '';
    });

    const computeScaleUnit = computed(() => {
      const minScale = computeMinScale.value;
      return minScale ? minScale.type : 'date';
    });

    const computeMinScale = computed(() => {
      const { taskScaleList } = reactData;
      return last(taskScaleList);
    });

    const computeScaleStep = computed(() => {
      const minScale = computeMinScale.value;
      const { step } = minScale;
      return toNumber(step || 1) || 1;
    });

    const computeWeekScale = computed(() => {
      const { taskScaleList } = reactData;
      return taskScaleList.find((item) => item.type === 'week');
    });

    const computeTaskViewScales = computed(() => {
      const taskViewOpts = computeTaskViewOpts.value;
      const { scales } = taskViewOpts;
      return scales;
    });

    const computeTaskLinkStyle = computed(() => {
      const { lineType, lineWidth, lineStatus, lineColor } =
        computeTaskLinkOpts.value;
      return `${lineType || ''}_${lineWidth || ''}_${lineStatus || ''}_${lineColor || ''}`;
    });

    const computeTitleField = computed(() => {
      const taskOpts = computeTaskOpts.value;
      return taskOpts.titleField || 'title';
    });

    const computeStartField = computed(() => {
      const taskOpts = computeTaskOpts.value;
      return taskOpts.startField || 'start';
    });

    const computeEndField = computed(() => {
      const taskOpts = computeTaskOpts.value;
      return taskOpts.endField || 'end';
    });

    const computeTypeField = computed(() => {
      const taskOpts = computeTaskOpts.value;
      return taskOpts.typeField || 'type';
    });

    const computeProgressField = computed(() => {
      const taskOpts = computeTaskOpts.value;
      return taskOpts.progressField || 'progress';
    });

    const computeScrollbarOpts = computed(() => {
      return Object.assign({}, cScrollbarConfig.value, props.scrollbarConfig);
    });

    const computeScrollbarXOpts = computed(() => {
      const scrollbarOpts = computeScrollbarOpts.value;
      return scrollbarOpts.xConfig || {};
    });

    const computeScrollbarYOpts = computed(() => {
      const scrollbarOpts = computeScrollbarOpts.value;
      return scrollbarOpts.yConfig || {};
    });

    const computeScrollXHeight = computed(() => {
      const scrollbarOpts = computeScrollbarOpts.value;
      const scrollbarXOpts = computeScrollbarXOpts.value;
      return toNumber(
        getDefaultConfig(
          getDefaultConfig(scrollbarXOpts.height, scrollbarOpts.height),
          0,
        ),
      );
    });

    const computeScrollYWidth = computed(() => {
      const scrollbarOpts = computeScrollbarOpts.value;
      const scrollbarYOpts = computeScrollbarYOpts.value;
      return toNumber(
        getDefaultConfig(
          getDefaultConfig(scrollbarYOpts.width, scrollbarOpts.width),
          0,
        ),
      );
    });

    const computeScrollXAutoHide = computed(() => {
      const scrollbarOpts = computeScrollbarOpts.value;
      const scrollbarXOpts = computeScrollbarXOpts.value;
      return getDefaultConfig(
        getDefaultConfig(scrollbarXOpts.autoHide, scrollbarOpts.autoHide),
        undefined,
      );
    });

    const computeScrollYAutoHide = computed(() => {
      const scrollbarOpts = computeScrollbarOpts.value;
      const scrollbarYOpts = computeScrollbarYOpts.value;
      return getDefaultConfig(
        getDefaultConfig(scrollbarYOpts.autoHide, scrollbarOpts.autoHide),
        undefined,
      );
    });

    const computeScrollbarXToTop = computed(() => {
      const scrollbarXOpts = computeScrollbarXOpts.value;
      return scrollbarXOpts.position === 'top';
    });

    const computeScrollbarYToLeft = computed(() => {
      const scrollbarYOpts = computeScrollbarYOpts.value;
      return scrollbarYOpts.position === 'left';
    });

    const computeCriticalPathVisible = computed(() => {
      const taskBarOpts = computeTaskBarOpts.value;
      return taskBarOpts.showCriticalPath;
    });

    const computeWrapperStyle = computed(() => {
      const { height, maxHeight, taskBarSubviewConfig } = props;
      const { isZMax, tZindex, overflowY, scrollbarWidth } = reactData;
      const isVScrollbar = computeIsVScrollbar.value;
      const taskViewOpts = computeTaskViewOpts.value;
      const { viewStyle, tableStyle } = taskViewOpts;
      const taskBarOpts = computeTaskBarOpts.value;
      const { barStyle } = taskBarOpts;
      const taskCriticalPathOpts = computeTaskCriticalPathOpts.value;
      const { lineColor: cpLineColor } = taskCriticalPathOpts;
      const taskBarSubviewOpts = computeTaskBarSubviewOpts.value;
      const taskNowLineOpts = computeTaskNowLineOpts.value;
      const {
        fontColor: nlfColor,
        bgColor: nlbgColor,
        width: nlWidth,
      } = taskNowLineOpts;
      const barWidth = computeScrollYWidth.value;
      const barHeight = computeScrollXHeight.value;
      const stys: AsComponentStyleType = {
        [`--${prefixCls.value}-scrollbar-width`]: overflowY
          ? isVScrollbar
            ? `var(--As-ui-scrollbar-y-width)`
            : `${scrollbarWidth}px`
          : '',
      };
      if (cpLineColor) {
        stys[`--${prefixCls.value}-view-bar-critical-path-line-color`] =
          cpLineColor;
      }
      if (isZMax) {
        stys.zIndex = tZindex;
      } else {
        if (height) {
          stys.height =
            height === 'auto' || height === '100%' ? '100%' : toCssUnit(height);
        }
        if (maxHeight) {
          stys.maxHeight =
            maxHeight === 'auto' || maxHeight === '100%'
              ? '100%'
              : toCssUnit(maxHeight);
        }
      }
      if (barWidth || barHeight) {
        stys[`--As-ui-scrollbar-y-width`] = toCssUnit(barWidth || barHeight);
        stys[`--As-ui-scrollbar-x-height`] = toCssUnit(barHeight || barWidth);
      }
      if (barStyle && !isFunction(barStyle)) {
        const { bgColor, completedBgColor, overviewBgColor } = barStyle;
        if (bgColor) {
          stys[`--${prefixCls.value}-view-task-bar-background-color`] = bgColor;
        }
        if (completedBgColor) {
          stys[
            `--${prefixCls.value}-view-task-bar-completed-background-color`
          ] = completedBgColor;
        }
        if (
          overviewBgColor &&
          hasEnableConf(taskBarSubviewConfig, taskBarSubviewOpts)
        ) {
          stys[`--${prefixCls.value}-view-task-bar-overview-background-color`] =
            overviewBgColor;
        }
      }
      if (nlfColor) {
        stys[`--${prefixCls.value}-view-task-now-line-color`] = nlfColor;
      }
      if (nlbgColor) {
        stys[`--${prefixCls.value}-view-task-now-line-background-color`] =
          nlbgColor;
      }
      if (nlWidth) {
        stys[`--${prefixCls.value}-view-task-now-line-width`] =
          toCssUnit(nlWidth);
      }
      if (viewStyle) {
        const { cellWidth } = viewStyle;
        if (cellWidth) {
          stys[`--${prefixCls.value}-view-default-cell-width`] =
            toCssUnit(cellWidth);
        }
      }
      if (tableStyle) {
        const { width: defTbWidth } = tableStyle;
        if (defTbWidth) {
          stys[`--${prefixCls.value}-view-table-default-width`] =
            toCssUnit(defTbWidth);
        }
      }
      return stys;
    });

    const computeTableExtendProps = computed(() => {
      const rest: Record<string, any> = {};
      const ganttProps: any = props;
      tableComponentPropKeys.forEach((key) => {
        if (ganttProps[key] !== undefined) {
          rest[key] = ganttProps[key];
        }
      });
      return rest;
    });

    const computeTableProps = computed(() => {
      const { showFooter, editConfig } = props;
      const { isZMax, footerData } = reactData;
      const taskViewOpts = computeTaskViewOpts.value;
      const { tableStyle } = taskViewOpts;
      const tableExtendProps = computeTableExtendProps.value;
      const tProps = Object.assign({}, tableExtendProps, {
        // 不支持修改的属性
        showOverflow: true,
        showHeaderOverflow: true,
        showFooterOverflow: true,
      });
      if (tableStyle) {
        const { border } = tableStyle;
        if (!eqNull(border)) {
          tProps.border = border;
        }
      }
      if (showFooter && !tProps.footerData) {
        // 如果未设置自己的标位数据，则使用代理的
        tProps.footerData = footerData;
      }
      if (isZMax) {
        if (tProps.maxHeight) {
          tProps.maxHeight = '100%';
        } else {
          tProps.height = '100%';
        }
      }
      if (editConfig) {
        tProps.editConfig = Object.assign({}, editConfig);
      }
      return tProps;
    });

    const computeCurrLayoutConf = computed(() => {
      const { layouts } = props;
      let confs: AsGanttPropTypes.Layouts = [];
      confs =
        layouts && layouts.length > 0
          ? layouts
          : cLayouts.value || defaultLayouts;
      let headKeys: AsGanttDefines.LayoutKey[] = [];
      let bodyKeys: AsGanttDefines.LayoutKey[] = [];
      let footKeys: AsGanttDefines.LayoutKey[] = [];
      if (confs.length > 0) {
        if (isArray(confs[0])) {
          headKeys = confs[0] as AsGanttDefines.LayoutKey[];
          bodyKeys = (confs[1] || []) as AsGanttDefines.LayoutKey[];
          footKeys = (confs[2] || []) as AsGanttDefines.LayoutKey[];
        } else {
          bodyKeys = confs as AsGanttDefines.LayoutKey[];
        }
      }
      return {
        headKeys,
        bodyKeys,
        footKeys,
      };
    });

    const computeCustomCurrentPageFlag = computed(() => {
      const pagerOpts = computePagerOpts.value;
      return pagerOpts.current;
    });

    const computeCustomPageSizeFlag = computed(() => {
      const pagerOpts = computePagerOpts.value;
      return pagerOpts.pageSize;
    });

    const computeCustomTotalFlag = computed(() => {
      const pagerOpts = computePagerOpts.value;
      return pagerOpts.total;
    });

    // TODO const computePageCount = computed(() => {
    //   const { tablePage } = reactData;
    //   return Math.max(Math.ceil(tablePage.total / tablePage.pageSize), 1);
    // });

    const computeIsLoading = computed(() => {
      const { loading } = props;
      const { tableLoading } = reactData;
      return loading || tableLoading;
    });

    const computeTableBorder = computed(() => {
      let { border } = props;
      const taskViewOpts = computeTaskViewOpts.value;
      const { viewStyle } = taskViewOpts;
      if (viewStyle && !eqNull(viewStyle.border)) {
        border = viewStyle.border;
      }
      if (border === true) {
        return 'full';
      }
      if (border) {
        return border;
      }
      return 'default';
    });

    const refMaps: AsGanttPrivateRef = {
      refElem,
      refTable,
      refGanttContainerElem,
      refClassifyWrapperElem,
      refPopupContainerElem,
    };

    const computeMaps: AsGanttPrivateComputed = {
      computeSize,
      computeIsVScrollbar,
      computeTaskOpts,
      computeTaskViewScaleOpts,
      computeTaskNowLineOpts,
      computeTaskViewOpts,
      computeTaskBarOpts,
      computeTaskBarMoveOpts,
      computeTaskBarMoveTooltipOpts,
      computeTaskBarResizeOpts,
      computeTaskBarResizeTooltipOpts,
      computeTaskSplitOpts,
      computeTaskBarMilestoneOpts,
      computeTaskCriticalPathOpts,
      computeTaskBarSubviewOpts,
      computeTaskBarTooltipOpts,
      computeTaskLinkOpts,
      computeTaskViewScales,
      computeScaleUnit,
      computeDateFormat,
      computeMinScale,
      computeScaleStep,
      computeWeekScale,
      computeTitleField,
      computeStartField,
      computeEndField,
      computeTypeField,
      computeProgressField,
      computeScrollbarOpts,
      computeScrollbarXOpts,
      computeScrollbarYOpts,
      computeScrollbarXToTop,
      computeScrollbarYToLeft,
    };

    const $asGantt = {
      xID,
      props,
      context,
      reactData,
      internalData,
      prefixCls,
      getRefMaps: () => refMaps,
      getComputeMaps: () => computeMaps,
    } as unknown as AsGanttConstructor & AsGanttPrivateMethods;

    const handleTaskScaleConfig = () => {
      const taskScaleConfs = computeTaskViewScales.value;
      const taskViewScaleOpts = computeTaskViewScaleOpts.value;
      const scaleConfs: AsGanttDefines.ColumnScaleObj[] = [];
      const keyMaps: Record<string, boolean> = {};
      const scaleList =
        taskScaleConfs && taskScaleConfs.length > 0
          ? taskScaleConfs
          : (['month', 'date'] as AsGanttDefines.ColumnScaleType[]);
      scaleList.forEach((conf) => {
        const sConf = !conf || isString(conf) ? { type: conf } : conf;
        const type = sConf.type;
        const level = getViewTypeLevel(type);
        if (!type || !viewTypeLevelMaps[type]) {
          log.error('errProp', [
            `type=${type}`,
            keys(viewTypeLevelMaps).join(','),
          ]);
          return;
        }
        if (keyMaps[type]) {
          log.error('repeatProp', ['type', type]);
          return;
        }
        const scaleObj = Object.assign(
          {},
          type ? taskViewScaleOpts[type] || {} : {},
          sConf,
          { level },
        );
        keyMaps[type] = true;
        scaleConfs.push(scaleObj as any);
      });
      reactData.taskScaleList = orderBy(scaleConfs, {
        field: 'level',
        order: 'desc',
      });
    };

    const initGanttView = () => {
      const $asTable = refTable.value;
      const $ganttView = refGanttView.value;
      if ($asTable && $ganttView) {
        $asTable?.handleConnectGanttView($ganttView);
      }
    };

    const initPages = (propKey?: 'current' | 'pageSize' | 'total') => {
      const { tablePage } = reactData;
      const { pagerConfig } = props;
      const pagerOpts = computePagerOpts.value;
      if (pagerConfig && isEnableConf(pagerOpts)) {
        if (propKey) {
          if (pagerOpts[propKey]) {
            tablePage[propKey] = toNumber(pagerOpts[propKey]);
          }
        } else {
          const { current, pageSize, total } = pagerOpts;
          if (current) {
            tablePage.current = current;
          }
          if (pageSize) {
            tablePage.pageSize = pageSize;
          }
          if (total) {
            tablePage.total = total;
          }
        }
      }
    };

    const pageChangeEvent = (page: number, pageSize: number) => {
      const { tablePage } = reactData;
      tablePage.current = page;
      tablePage.pageSize = pageSize;
      $asGantt.dispatchEvent(
        'pageChange',
        {
          $gantt: $asGantt,
          current: page,
          pageSize,
        },
        null,
      );
    };

    const handleZoom = (isMax?: boolean) => {
      const { isZMax } = reactData;
      if (isMax ? !isZMax : isZMax) {
        reactData.isZMax = !isZMax;
        if (reactData.tZindex < getLastZIndex()) {
          reactData.tZindex = nextZIndex();
        }
      }
      return nextTick()
        .then(() => $asGantt.recalculate(true))
        .then(() => {
          setTimeout(() => $asGantt.recalculate(true), 15);
          return reactData.isZMax;
        });
    };

    // TODO const getConfigSlot = (slotConfigs?: Record<string, any>) => {
    //   const slotConf: Record<string, any> = {};
    //   objectMap(slotConfigs, (slotFunc, slotKey) => {
    //     if (slotFunc) {
    //       if (isString(slotFunc)) {
    //         if ((slots as any)[slotFunc]) {
    //           slotConf[slotKey] = (slots as any)[slotFunc];
    //         } else {
    //           log.error('notSlot', [slotFunc]);
    //         }
    //       } else {
    //         slotConf[slotKey] = slotFunc;
    //       }
    //     }
    //   });
    //   return slotConf;
    // };

    const dragSplitEvent = (evnt: MouseEvent) => {
      const el = refElem.value;
      if (!el) {
        return;
      }
      const ganttContainerEl = refGanttContainerElem.value;
      if (!ganttContainerEl) {
        return;
      }
      const tableWrapperEl = refTableWrapper.value;
      if (!tableWrapperEl) {
        return;
      }
      const rsSplitLineEl = refResizableSplitTip.value;
      if (!rsSplitLineEl) {
        return;
      }
      const taskViewOpts = computeTaskViewOpts.value;
      const containerRect = ganttContainerEl.getBoundingClientRect();
      // eslint-disable-next-line unicorn/better-dom-traversing
      const rsSplitTipEl = rsSplitLineEl.children[0] as HTMLDivElement;
      const disX = evnt.clientX;
      const ganttWidth = ganttContainerEl.clientWidth;
      const tableWidth = tableWrapperEl.clientWidth;
      const tableMinWidth =
        (taskViewOpts.tableStyle &&
          toNumber(taskViewOpts.tableStyle.minWidth)) ||
        80;
      let targetTableWidth = tableWidth;
      let offsetLeft = -1;
      addClass(el, 'is--split-drag');

      const handleReStyle = (evnt: MouseEvent) => {
        // eslint-disable-next-line unicorn/better-dom-traversing
        const rsNumLeftEl = rsSplitTipEl.children[0] as HTMLDivElement;
        // eslint-disable-next-line unicorn/better-dom-traversing
        const rsNumRightEl = rsSplitTipEl.children[1] as HTMLDivElement;
        let tipHeight = 0;
        if (rsNumLeftEl) {
          if (offsetLeft < 0) {
            rsNumLeftEl.style.display = 'none';
          } else {
            rsNumLeftEl.textContent = `${targetTableWidth}px`;
            rsNumLeftEl.style.display = 'block';
            tipHeight = rsNumLeftEl.offsetHeight;
          }
        }
        if (rsNumRightEl) {
          if (offsetLeft < 0) {
            rsNumRightEl.textContent = `${Math.floor(containerRect.width - targetTableWidth)}px`;
            rsNumRightEl.style.display = 'block';
            tipHeight = rsNumRightEl.offsetHeight;
          } else {
            rsNumRightEl.style.display = 'none';
          }
        }
        const tipTop = evnt.clientY - containerRect.top - tipHeight / 2;
        rsSplitLineEl.style.left = `${targetTableWidth}px`;
        rsSplitTipEl.style.top = `${Math.min(containerRect.height - tipHeight - 1, Math.max(1, tipTop))}px`;
      };

      document.onmousemove = (evnt) => {
        evnt.preventDefault();
        offsetLeft = evnt.clientX - disX;
        targetTableWidth = Math.min(
          ganttWidth - 80,
          Math.max(tableMinWidth, tableWidth + offsetLeft),
        );
        handleReStyle(evnt);
      };
      document.onmouseup = () => {
        document.onmousemove = null;
        document.onmouseup = null;
        rsSplitLineEl.style.display = '';
        tableWrapperEl.style.width = `${targetTableWidth}px`;
        removeClass(el, 'is--split-drag');
        const $asTable = refTable.value;
        if ($asTable) {
          $asTable.recalculate(true);
        }
      };
      rsSplitLineEl.style.display = 'block';
      handleReStyle(evnt);
    };

    const handleSplitAnimat = () => {
      const taskSplitOpts = computeTaskSplitOpts.value;
      const { animation } = taskSplitOpts;
      if (animation) {
        const { _taTime } = internalData;
        if (_taTime) {
          clearTimeout(_taTime);
        }
        reactData.showSplitAnimat = true;
        internalData._taTime = setTimeout(() => {
          reactData.showSplitAnimat = false;
          internalData._taTime = null;
        }, 350);
      }
    };

    const handleSplitLeftViewEvent = () => {
      handleSplitAnimat();
      reactData.showLeftView = !reactData.showLeftView;
    };

    const handleSplitRightViewEvent = () => {
      handleSplitAnimat();
      reactData.showRightView = !reactData.showRightView;
    };

    const tableCompEvents: AsTableEventProps = {};
    tableComponeEmits.forEach((name) => {
      const type = camelCase(`on-${name}`) as keyof AsTableEventProps;
      tableCompEvents[type] = (...args: any[]) => emit(name as any, ...args);
    });

    const handleGlobalKeydownEvent = (evnt: KeyboardEvent) => {
      const zoomOpts = computeZoomOpts.value;
      const isEsc = globalEvents.hasKey(evnt, GLOBAL_EVENT_KEYS.ESCAPE);
      if (isEsc && reactData.isZMax && zoomOpts.escRestore !== false) {
        $asGantt.triggerZoomEvent(evnt);
      }
    };

    const dispatchEvent = (
      type: ValueOf<AsGanttEmits>,
      params: Record<string, any>,
      evnt: Event | null,
    ) => {
      emit(type as any, createEvent(evnt, { $gantt: $asGantt }, params));
    };

    const handleTargetEnterEvent = (isClear: boolean) => {
      const $tooltip = refTooltip.value;
      clearTimeout(internalData.barTipTimeout);
      if (isClear) {
        $asGantt.closeTaskBarTooltip();
      } else {
        if ($tooltip && $tooltip.setActived) {
          $tooltip.setActived(true);
        }
      }
    };

    const ganttMethods: GanttMethods = {
      dispatchEvent,
      getEl() {
        return refElem.value as HTMLDivElement;
      },
      getParams() {
        return props.params;
      },
      zoom() {
        if (reactData.isZMax) {
          return $asGantt.revert();
        }
        return $asGantt.maximize();
      },
      isMaximized() {
        return reactData.isZMax;
      },
      maximize() {
        return handleZoom(true);
      },
      revert() {
        return handleZoom();
      },
      refreshTaskView() {
        const $ganttView = refGanttView.value;
        if ($ganttView) {
          return $ganttView.refreshData();
        }
        return nextTick();
      },
      hasTableViewVisible() {
        return reactData.showLeftView;
      },
      showTableView() {
        reactData.showLeftView = true;
        return nextTick();
      },
      hideTableView() {
        reactData.showLeftView = false;
        // 至少显示一个
        if (!reactData.showRightView) {
          reactData.showRightView = true;
        }
        return nextTick();
      },
      hasTaskViewVisible() {
        return reactData.showRightView;
      },
      showTaskView() {
        reactData.showRightView = true;
        return nextTick();
      },
      hideTaskView() {
        reactData.showRightView = false;
        // 至少显示一个
        if (!reactData.showLeftView) {
          reactData.showLeftView = true;
        }
        return nextTick();
      },
      /**
       * 关闭 bar tooltip
       */
      closeTaskBarTooltip() {
        const { barTipStore } = reactData;
        const $tooltip = refTooltip.value;
        if (barTipStore.visible) {
          Object.assign(barTipStore, {
            row: null,
            content: null,
            visible: false,
            params: {},
          });
          if ($tooltip && $tooltip.close) {
            $tooltip.close();
          }
        }
        return nextTick();
      },
      scrollToDateView(colDate) {
        const $ganttView = refGanttView.value;
        if ($ganttView) {
          const ganttViewReactData = $ganttView.reactData;
          const ganttViewInternalData = $ganttView.internalData;
          const { viewCellWidth } = ganttViewReactData;
          const { visibleColumn, elemStore } = ganttViewInternalData;
          const currDate = toStringDate(colDate);
          const currTime = currDate.getTime();
          const colIndex = findIndexOf(
            visibleColumn,
            (column) => currTime === column.dateObj.date.getTime(),
          );
          const bodyScrollElem = getRefElem(elemStore['main-body-scroll']);
          if (colIndex > -1 && bodyScrollElem) {
            bodyScrollElem.scrollLeft = floor(colIndex * viewCellWidth);
          }
        }
        return nextTick();
      },
      scrollToTaskView(rowOrRowid) {
        const $asTable = refTable.value;
        if ($asTable) {
          const rowid =
            isString(rowOrRowid) || isNumber(rowOrRowid)
              ? rowOrRowid
              : $asTable.getRowid(rowOrRowid);
          return $asTable.scrollToRow(rowOrRowid).then(() => {
            const $ganttView = refGanttView.value;
            if ($ganttView) {
              const ganttViewReactData = $ganttView.reactData;
              const ganttViewInternalData = $ganttView.internalData;
              const { viewCellWidth } = ganttViewReactData;
              const { chartMaps, elemStore } = ganttViewInternalData;
              const chartRest = rowid ? chartMaps[rowid] : null;
              if (chartRest) {
                const bodyScrollElem = getRefElem(
                  elemStore['main-body-scroll'],
                );
                if (bodyScrollElem) {
                  bodyScrollElem.scrollLeft = floor(
                    chartRest.oLeftSize * viewCellWidth,
                  );
                }
              }
            }
          });
        }
        return nextTick();
      },
      getCriticalPath() {
        const { criticalRowIds, criticalLinks } = reactData;
        const { criticalRowMaps } = internalData;
        return {
          rowIds: criticalRowIds.slice(0),
          rows: Array.from(criticalRowMaps.values()),
          links: criticalLinks.slice(0),
        };
      },
    };

    const ganttPrivateMethods: GanttPrivateMethods = {
      extendTableMethods,
      callSlot(slotFunc, params) {
        if (slotFunc) {
          if (isString(slotFunc)) {
            slotFunc = (slots as any)[slotFunc] || null;
          }
          if (isFunction(slotFunc)) {
            return getSlotVNs(slotFunc(params));
          }
        }
        return [];
      },

      /**
       * 获取需要排除的高度
       */
      getExcludeHeight() {
        const { height } = props;
        const { isZMax } = reactData;
        const el = refElem.value;
        if (el) {
          const topWrapper = refTopWrapper.value;
          const bottomWrapper = refBottomWrapper.value;
          const pagerWrapper = refPagerWrapper.value;
          const parentEl = el.parentElement;
          let parentPaddingSize = 0;
          if (parentEl && (height === '100%' || height === 'auto')) {
            parentPaddingSize = isZMax ? 0 : getPaddingTopBottomSize(parentEl);
          }
          return (
            parentPaddingSize +
            getPaddingTopBottomSize(el) +
            getOffsetHeight(topWrapper) +
            getOffsetHeight(bottomWrapper) +
            getOffsetHeight(pagerWrapper)
          );
        }
        return 0;
      },
      getParentElem() {
        const el = refElem.value;
        if (!el) {
          return null;
        }
        let parentEl = el.parentElement;
        // 如果是虚拟滚动条
        if (parentEl && hasClass(parentEl, `${prefixCls.value}--view-inner`)) {
          parentEl = parentEl.parentElement;
        }
        return parentEl;
      },
      getParentHeight() {
        const el = refElem.value;
        if (el) {
          const parentEl = $asGantt.getParentElem();
          return (
            (reactData.isZMax
              ? getDomNode().visibleHeight
              : parentEl
                ? toNumber(getComputedStyle(parentEl).height)
                : 0) - ganttPrivateMethods.getExcludeHeight()
          );
        }
        return 0;
      },
      triggerZoomEvent(evnt) {
        $asGantt.zoom();
        $asGantt.dispatchEvent(
          'zoom',
          { type: reactData.isZMax ? 'max' : 'revert' },
          evnt,
        );
      },
      handleTaskCellClickEvent(evnt, params) {
        const $asTable = refTable.value;
        if ($asTable) {
          const tableReactData = $asTable.reactData;
          const { radioColumn, checkboxColumn } = tableReactData;
          const { computeRadioOpts, computeCheckboxOpts, computeRowOpts } =
            $asTable.getComputeMaps();
          const radioOpts = computeRadioOpts.value;
          const checkboxOpts = computeCheckboxOpts.value;
          const rowOpts = computeRowOpts.value;
          const { row } = params;
          // 如果是当前行
          if (rowOpts.isCurrent) {
            $asTable.triggerCurrentRowEvent(
              evnt,
              Object.assign(
                {
                  $table: $asTable,
                  rowIndex: $asTable.getRowIndex(row),
                  $rowIndex: $asTable.getVMRowIndex(row),
                },
                params,
              ),
            );
          }
          // 如果是单选框
          if (radioColumn && radioOpts.trigger === 'row') {
            $asTable.triggerRadioRowEvent(evnt, params);
          }
          // 如果是复选框
          if (checkboxColumn && checkboxOpts.trigger === 'row') {
            $asTable.handleToggleCheckRowEvent(evnt, params);
          }
        }
        reactData.isActiveCeLe = false;
        reactData.activeBarRowid = null;
        reactData.activeLink = null;
        $asGantt.dispatchEvent('taskCellClick', params, evnt);
      },
      handleTaskCellDblclickEvent(evnt, params) {
        $asGantt.dispatchEvent('taskCellDblclick', params, evnt);
      },
      handleTaskBarClickEvent(evnt, params) {
        const $asTable = refTable.value;
        const taskBarOpts = computeTaskBarOpts.value;
        const { linkCreatable } = taskBarOpts;
        const { row } = params;
        reactData.isActiveCeLe = !!linkCreatable;
        reactData.activeBarRowid = $asTable ? $asTable.getRowid(row) : row;
        reactData.activeLink = null;
        $asGantt.dispatchEvent('taskBarClick', params, evnt);
      },
      handleTaskBarDblclickEvent(evnt, params) {
        $asGantt.dispatchEvent('taskBarDblclick', params, evnt);
      },
      triggerTaskBarTooltipEvent(evnt, params) {
        const { barTipStore, activeLink } = reactData;
        const { dragBarRow, dragLineRow } = internalData;
        if (dragBarRow || dragLineRow) {
          return;
        }
        if (activeLink) {
          return;
        }
        const taskBarTooltipOpts = computeTaskBarTooltipOpts.value;
        const titleField = computeTitleField.value;
        const { contentMethod } = taskBarTooltipOpts;
        const { row } = params;
        let content = formatText(get(row, titleField));
        if (contentMethod) {
          const customContnet = contentMethod(params);
          if (!eqNull(customContnet)) {
            content = `${customContnet}`;
          }
        }
        handleTargetEnterEvent(barTipStore.row !== row);
        const tipContent = formatText(content);
        Object.assign(barTipStore, {
          row,
          visible: true,
          content: tipContent,
          params,
        });
        nextTick(() => {
          const $tooltip = refTooltip.value;
          if ($tooltip) {
            if ($tooltip.openByEvent) {
              $tooltip.openByEvent(evnt, evnt.currentTarget, tipContent);
            } else if ($tooltip.open) {
              $tooltip.open(evnt.currentTarget, tipContent);
            }
          }
        });
      },
      handleTaskBarTooltipLeaveEvent() {
        const taskBarTooltipOpts = computeTaskBarTooltipOpts.value;
        let $tooltip = refTooltip.value;
        if ($tooltip && $tooltip.setActived) {
          $tooltip.setActived(false);
        }
        if (taskBarTooltipOpts.enterable) {
          internalData.barTipTimeout = setTimeout(() => {
            $tooltip = refTooltip.value;
            if ($tooltip && $tooltip.isActived && !$tooltip.isActived()) {
              $asGantt.closeTaskBarTooltip();
            }
          }, taskBarTooltipOpts.leaveDelay);
        } else {
          $asGantt.closeTaskBarTooltip();
        }
      },
      handleTaskHeaderContextmenuEvent(evnt, params) {
        const $asTable = refTable.value;
        if ($asTable) {
          const tableProps = $asTable.props;
          const { menuConfig } = tableProps;
          if (isEnableConf(menuConfig)) {
            evnt.stopPropagation();
            $asTable.handleOpenMenuEvent(evnt, 'header', params);
            $asTable.dispatchEvent('headerCellMenu', params, evnt);
          }
        }
      },
      handleTaskBodyContextmenuEvent(evnt, params) {
        const $asTable = refTable.value;
        if ($asTable) {
          const tableProps = $asTable.props;
          const { menuConfig } = tableProps;
          if (isEnableConf(menuConfig)) {
            evnt.stopPropagation();
            $asTable.handleOpenMenuEvent(evnt, 'body', params);
            $asTable.dispatchEvent('cellMenu', params, evnt);
          }
        }
      },
      handleTaskFooterContextmenuEvent(evnt, params) {
        const $asTable = refTable.value;
        if ($asTable) {
          const tableProps = $asTable.props;
          const { menuConfig } = tableProps;
          if (isEnableConf(menuConfig)) {
            evnt.stopPropagation();
            $asTable.handleOpenMenuEvent(evnt, 'footer', params);
            $asTable.dispatchEvent('footerCellMenu', params, evnt);
          }
        }
      },
      handleTaskBarContextmenuEvent(evnt, params) {
        const $asTable = refTable.value;
        if ($asTable) {
          const tableProps = $asTable.props;
          const { menuConfig } = tableProps;
          if (isEnableConf(menuConfig)) {
            evnt.stopPropagation();
            $asTable.handleOpenMenuEvent(evnt, 'body', params);
            $asTable.dispatchEvent('cellMenu', params, evnt);
          }
        }
      },
    };

    Object.assign(
      $asGantt,
      ganttExtendTableMethods,
      ganttMethods,
      ganttPrivateMethods,
      {
        loadColumn(columns: any[]) {
          const $asTable = refTable.value;
          // 检查插槽
          eachTree(columns, (column) => {
            const { type } = column;
            if (column.slots) {
              each(column.slots, (func) => {
                if (!isFunction(func) && !(slots as any)[func]) {
                  log.error('notSlot', [func]);
                }
              });
            }
            if (type === 'expand') {
              log.error('errProp', [
                'type=expand',
                'type=seq,radio,checkbox,html',
              ]);
            }
          });
          reactData.currLeftSpacing = 0;
          reactData.currRightSpacing = 0;
          if ($asTable) {
            return $asTable.loadColumn(columns);
          }
          return nextTick();
        },
        reloadColumn(columns: any[]) {
          $asGantt.clearAll();
          return $asGantt.loadColumn(columns);
        },
      },
    );

    /**
     * 渲染表格顶部区域
     */
    const renderTop = () => {
      const topSlot = slots.top;
      if (topSlot) {
        return h(
          'div',
          {
            ref: refTopWrapper,
            key: 'top',
            class: `${prefixCls.value}--top-wrapper`,
          },
          topSlot({ $gantt: $asGantt } as any),
        );
      }
      return createCommentVNode();
    };

    const renderTableLeft = () => {
      const leftSlot = slots.left;
      if (leftSlot) {
        return h(
          'div',
          {
            class: `${prefixCls.value}--left-wrapper`,
          },
          leftSlot({ $gantt: $asGantt } as any),
        );
      }
      return createCommentVNode();
    };

    const renderTableRight = () => {
      const rightSlot = slots.right;
      if (rightSlot) {
        return h(
          'div',
          {
            class: `${prefixCls.value}--right-wrapper`,
          },
          rightSlot({ $gantt: $asGantt } as any),
        );
      }
      return createCommentVNode();
    };

    const renderTable = () => {
      const tableProps = computeTableProps.value;
      const tableOns = Object.assign({}, tableCompEvents);
      const emptySlot = slots.empty;
      const loadingSlot = slots.loading;
      const rowDragIconSlot = slots.rowDragIcon || slots['row-drag-icon'];
      const columnDragIconSlot =
        slots.columnDragIcon || slots['column-drag-icon'];
      const headerTooltipSlot = slots.headerTooltip || slots['header-tooltip'];
      const tooltipSlot = slots.tooltip;
      const footerTooltipSlot = slots.footerTooltip || slots['footer-tooltip'];
      const slotObj: {
        columnDragIcon?(params: any): any;
        empty?(params: any): any;
        footerTooltip?(params: any): any;
        headerTooltip?(params: any): any;
        loading?(params: any): any;
        rowDragIcon?(params: any): any;
        tooltip?(params: any): any;
      } = {};
      if (emptySlot) {
        slotObj.empty = emptySlot;
      }
      if (loadingSlot) {
        slotObj.loading = loadingSlot;
      }
      if (rowDragIconSlot) {
        slotObj.rowDragIcon = rowDragIconSlot;
      }
      if (columnDragIconSlot) {
        slotObj.columnDragIcon = columnDragIconSlot;
      }
      if (headerTooltipSlot) {
        slotObj.headerTooltip = headerTooltipSlot;
      }
      if (tooltipSlot) {
        slotObj.tooltip = tooltipSlot;
      }
      if (footerTooltipSlot) {
        slotObj.footerTooltip = footerTooltipSlot;
      }

      return (
        <div class={`${prefixCls.value}--table-wrapper`} ref={refTableWrapper}>
          <Table ref={refTable} {...tableProps} {...tableOns}>
            {slotObj}
          </Table>
        </div>
      );
    };

    /**
     * 渲染表格底部区域
     */
    const renderBottom = () => {
      if (slots.bottom) {
        return h(
          'div',
          {
            ref: refBottomWrapper,
            key: 'bottom',
            class: `${prefixCls.value}--bottom-wrapper`,
          },
          slots.bottom({ $gantt: $asGantt } as any),
        );
      }
      return createCommentVNode();
    };

    const renderPager = () => {
      const pagerSlot = slots.pager;
      const pagerOpts = computePagerOpts.value;

      return (
        <div
          class={`${prefixCls.value}--pager-wrapper`}
          key="pager"
          ref={refPagerWrapper}
        >
          {pagerSlot ? (
            pagerSlot({ $gantt: $asGantt } as any)
          ) : (
            <Pagination {...pagerOpts} onChange={pageChangeEvent}></Pagination>
          )}
        </div>
      );
    };

    const renderTaskView = () => {
      return (
        <div class={`${prefixCls.value}--view-wrapper`} ref={refGanttWrapper}>
          <GanttViewComponent
            prefixCls={prefixCls.value}
            ref={refGanttView}
          ></GanttViewComponent>
        </div>
      );
    };

    const renderSplitBar = () => {
      const { showLeftView, showRightView } = reactData;
      const taskSplitOpts = computeTaskSplitOpts.value;
      const {
        enabled,
        resize,
        showCollapseTableButton,
        showCollapseTaskButton,
      } = taskSplitOpts;
      if (!enabled) {
        return createCommentVNode();
      }
      const isResize = resize && showLeftView && showRightView;
      const ons: {
        onMousedown?: typeof dragSplitEvent;
      } = {};
      if (isResize) {
        ons.onMousedown = dragSplitEvent;
      }
      return (
        <div
          class={[
            `${prefixCls.value}--view-split-bar`,
            {
              'is--resize': isResize,
            },
          ]}
        >
          <div class={`${prefixCls.value}--view-split-bar-handle`} {...ons} />
          {showCollapseTableButton || showCollapseTaskButton ? (
            <div class={`${prefixCls.value}--view-split-bar-btn-wrapper`}>
              {showCollapseTableButton && showRightView ? (
                <div
                  class={[
                    `${prefixCls.value}--view-split-bar-action-btn`,
                    showLeftView ? 'is--prev' : 'is--next',
                  ]}
                  onClick={handleSplitLeftViewEvent}
                >
                  {showLeftView ? <LeftOutlined /> : <RightOutlined />}
                </div>
              ) : (
                createCommentVNode()
              )}
              {showCollapseTaskButton && showLeftView ? (
                <div
                  class={[
                    `${prefixCls.value}--view-split-bar-action-btn`,
                    showRightView ? 'is--next' : 'is--prev',
                  ]}
                  onClick={handleSplitRightViewEvent}
                >
                  {showRightView ? <RightOutlined /> : <LeftOutlined />}
                </div>
              ) : (
                createCommentVNode()
              )}
            </div>
          ) : (
            createCommentVNode()
          )}
        </div>
      );
    };

    const renderChildLayout = (layoutKeys: AsGanttDefines.LayoutKey[]) => {
      const { showLeftView, showRightView, overflowY, overflowX } = reactData;
      const isVScrollbar = computeIsVScrollbar.value;
      const taskSplitOpts = computeTaskSplitOpts.value;
      const scrollbarXToTop = computeScrollbarXToTop.value;
      const scrollbarYToLeft = computeScrollbarYToLeft.value;
      const scrollXAutoHide = computeScrollXAutoHide.value;
      const scrollYAutoHide = computeScrollYAutoHide.value;
      const { autoHideCollapseButton } = taskSplitOpts;

      const childVNs: VNode[] = [];
      layoutKeys.forEach((key) => {
        switch (key) {
          case 'Bottom': {
            childVNs.push(renderBottom());
            break;
          }
          case 'Gantt': {
            childVNs.push(
              <div
                class={[
                  `${prefixCls.value}--gantt-container`,
                  `sx-pos--${scrollbarXToTop ? 'top' : 'bottom'}`,
                  `sy-pos--${scrollbarYToLeft ? 'left' : 'right'}`,
                  {
                    'is--virtual-scrollbar': isVScrollbar,
                    'ov-x--auto-hide': isVScrollbar && scrollXAutoHide,
                    'ov-y--auto-hide': isVScrollbar && scrollYAutoHide,
                    'show--left': showLeftView,
                    'hide--left': !showLeftView,
                    'show--right': showRightView,
                    'hide--right': !showRightView,
                    'is--ah-split-btn': autoHideCollapseButton,
                    'is--scroll-y': overflowY,
                    'is--scroll-x': overflowX,
                  },
                ]}
                key="tv"
                ref={refGanttContainerElem}
              >
                <>
                  {renderTableLeft()}
                  {renderTable()}
                  {renderSplitBar()}
                  {renderTaskView()}
                  {renderTableRight()}
                  <div ref={refClassifyWrapperElem} />
                  <div
                    class={`${prefixCls.value}--resizable-split-tip`}
                    ref={refResizableSplitTip}
                  >
                    <div
                      class={`${prefixCls.value}--resizable-split-tip-number`}
                    >
                      <div
                        class={`${prefixCls.value}--resizable-split-number-left`}
                      />
                      <div
                        class={`${prefixCls.value}--resizable-split-number-right`}
                      />
                    </div>
                  </div>
                  <div class={`${prefixCls.value}--border-line`} />
                </>
              </div>,
            );
            break;
          }
          case 'Pager': {
            childVNs.push(renderPager());
            break;
          }
          case 'Top': {
            childVNs.push(renderTop());
            break;
          }
          default: {
            log.error('notProp', [`layouts -> ${key}`]);
            break;
          }
        }
      });

      return childVNs;
    };

    const renderLayout = () => {
      const { barTipStore } = reactData;
      const currLayoutConf = computeCurrLayoutConf.value;
      const { bodyKeys, headKeys, footKeys } = currLayoutConf;
      const taskBarTooltipOpts = computeTaskBarTooltipOpts.value;
      const taskBarTooltipSlot =
        slots.taskBarTooltip || slots['task-bar-tooltip'];

      return (
        <>
          <div class={clsx(`${prefixCls.value}--layout-header-wrapper`)}>
            {renderChildLayout(headKeys)}
          </div>
          <div class={clsx(`${prefixCls.value}--layout-body-wrapper`)}>
            <div
              class={clsx(`${prefixCls.value}--layout-body-content-wrapper`)}
            >
              {renderChildLayout(bodyKeys)}
            </div>
          </div>
          <div class={clsx(`${prefixCls.value}--layout-footer-wrapper`)}>
            {renderChildLayout(footKeys)}
          </div>
          <div ref={refPopupContainerElem}></div>
          <SharedTooltip
            enterable={taskBarTooltipOpts.enterable}
            enterDelay={taskBarTooltipOpts.enterDelay}
            height={taskBarTooltipOpts.height}
            isArrow={false}
            key="gtp"
            leaveDelay={taskBarTooltipOpts.leaveDelay}
            maxHeight={taskBarTooltipOpts.maxHeight}
            maxWidth={taskBarTooltipOpts.maxWidth}
            minHeight={taskBarTooltipOpts.minHeight}
            minWidth={taskBarTooltipOpts.minWidth}
            ref={refTooltip}
            useHtml={taskBarTooltipOpts.useHtml}
            v-slots={
              taskBarTooltipSlot
                ? {
                    content: () => {
                      const { row, content: tooltipContent } = barTipStore;
                      if (row) {
                        return (
                          <div>
                            {taskBarTooltipSlot(
                              Object.assign(
                                { tooltipContent, $gantt: $asGantt },
                                barTipStore.params,
                              ),
                            )}
                          </div>
                        );
                      }
                      return createCommentVNode();
                    },
                  }
                : undefined
            }
            width={taskBarTooltipOpts.width}
          ></SharedTooltip>
        </>
      );
    };

    const renderVN = () => {
      const {
        showLeftView,
        showRightView,
        overflowY,
        overflowX,
        showSplitAnimat,
      } = reactData;
      const prefix = prefixCls.value;
      const tableBorder = computeTableBorder.value;
      const scrollbarXToTop = computeScrollbarXToTop.value;
      const scrollbarYToLeft = computeScrollbarYToLeft.value;
      const isVScrollbar = computeIsVScrollbar.value;
      const taskSplitOpts = computeTaskSplitOpts.value;
      const isLoading = computeIsLoading.value;
      const wrapperStyle = computeWrapperStyle.value;

      return (
        <div
          class={clsx(
            prefix,
            hashId.value,
            cssVarCls.value,
            `border--${tableBorder}`,
            `sx-pos--${scrollbarXToTop ? 'top' : 'bottom'}`,
            `sy-pos--${scrollbarYToLeft ? 'left' : 'right'}`,
            {
              [`${prefixCls.value}-large`]: computeSize.value === 'large',
              [`${prefixCls.value}-small`]: computeSize.value === 'small',
              [`${prefixCls.value}-medium`]: computeSize.value === 'medium',
              'is--virtual-scrollbar': isVScrollbar,
              'is--round': props.round,
              'show--animat': taskSplitOpts.animation,
              'is--maximize': reactData.isZMax,
              'is--loading': isLoading,
              'is--animat': showSplitAnimat,
              'show--left': showLeftView,
              'hide--left': !showLeftView,
              'show--right': showRightView,
              'hide--right': !showRightView,
              'is--scroll-y': overflowY,
              'is--scroll-x': overflowX,
            },
          )}
          ref={refElem}
          style={wrapperStyle}
        >
          {renderLayout()}
        </div>
      );
    };

    const columnFlag = ref(0);
    watch(
      () => (props.columns ? props.columns.length : -1),
      () => {
        columnFlag.value++;
      },
    );
    watch(
      () => props.columns,
      () => {
        columnFlag.value++;
      },
    );

    watch(columnFlag, () => {
      nextTick(() => $asGantt.loadColumn(props.columns || []));
    });

    watch(computeCustomCurrentPageFlag, () => {
      initPages('current');
    });

    watch(computeCustomPageSizeFlag, () => {
      initPages('pageSize');
    });

    watch(computeCustomTotalFlag, () => {
      initPages('total');
    });

    const reViewFlag = ref(0);
    watch(computeTaskViewScales, () => {
      handleTaskScaleConfig();
      reViewFlag.value++;
    });
    watch(computeCriticalPathVisible, () => {
      reViewFlag.value++;
    });
    watch(reViewFlag, () => {
      $asGantt.refreshTaskView();
    });

    watch(computeTaskLinkStyle, () => {
      if ($asGantt.handleUpTaskLinkData) {
        $asGantt.handleUpTaskLinkData();
      }
    });

    hooks.forEach((options) => {
      const { setupGantt } = options;
      if (setupGantt) {
        const hookRest = setupGantt($asGantt);
        if (hookRest && isObject(hookRest)) {
          Object.assign($asGantt, hookRest);
        }
      }
    });

    if ($asGantt.handleTaskLoadLinks && props.links) {
      $asGantt.handleTaskLoadLinks(props.links);
    }

    handleTaskScaleConfig();
    initPages();

    onMounted(() => {
      const taskBarSubviewOpts = computeTaskBarSubviewOpts.value;
      const { barStyle } = taskBarSubviewOpts;
      if (barStyle) {
        if ((barStyle as any).top) {
          log.warn('delProp', [
            'task-bar-subview-config.barStyle.top',
            'task-bar-subview-config.barStyle.style.top',
          ]);
        }
        if ((barStyle as any).backgroundColor) {
          log.warn('delProp', [
            'task-bar-subview-config.barStyle.backgroundColor',
            'task-bar-subview-config.barStyle.style.backgroundColor',
          ]);
        }
      }
      if (!$asGantt.handleUpTaskLinkData) {
        if (props.links) {
          log.warn('notProp', ['links']);
        }
        if (props.taskLinkConfig) {
          log.warn('notProp', ['task-link-config']);
        }
      }
      nextTick(() => {
        const { columns } = props;
        if (props.treeConfig && props.links) {
          const $asTable = refTable.value;
          if ($asTable) {
            const { computeTreeOpts } = $asTable.getComputeMaps();
            const treeOpts = computeTreeOpts.value;
            if (!treeOpts.transform) {
              log.error('notSupportProp', [
                'links',
                'tree-config.transform=false',
                'tree-config.transform=true',
              ]);
            }
          }
        }

        if (props.expandConfig) {
          log.warn('notProp', ['expand-config']);
        }

        if (columns && columns.length > 0) {
          $asGantt.loadColumn(columns);
        }
      });
      initGanttView();
      globalEvents.on($asGantt, 'keydown', handleGlobalKeydownEvent);
    });

    onBeforeUnmount(() => {
      assign(reactData, createReactData());
      assign(internalData, createInternalData());
    });

    onUnmounted(() => {
      globalEvents.off($asGantt, 'keydown');
    });

    $asGantt.renderVN = renderVN;

    provide('$asGrid', null);
    provide('$asGantt', $asGantt);

    context.expose($asGantt);

    return renderVN;
  },
  {
    name: 'AsGantt',
    inheritAttrs: false,
  },
);

export default Gantt;

/* eslint-disable unicorn/better-dom-traversing */
import type { AsTableConstructor } from '../table/types/table';
import type {
  AsGanttConstructor,
  AsGanttDefines,
  AsGanttPrivateMethods,
  AsGanttPropTypes,
} from './types/gantt';
import type {
  AsGanttViewConstructor,
  AsGanttViewMethods,
  AsGanttViewPrivateMethods,
  GanttViewInternalData,
  GanttViewPrivateComputed,
  GanttViewPrivateRef,
  GanttViewReactData,
} from './types/gantt-view';

import {
  computed,
  createCommentVNode,
  defineComponent,
  inject,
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
import {
  arrayEach,
  assign,
  clsx,
  eachTree,
  get,
  getDayOfMonth,
  getDayOfQuarter,
  getDayOfYear,
  getWhatDay,
  getWhatHours,
  getWhatMinutes,
  getWhatMonth,
  getWhatQuarter,
  getWhatSeconds,
  getWhatWeek,
  getWhatYear,
  getYearWeek,
  padStart,
  toDateString,
  toNumber,
  toStringDate,
  uniqueId,
} from '@arvin-studio/kit';

import {
  addClass,
  hasClass,
  removeClass,
  setScrollLeft,
  setScrollTop,
} from '../_util/dom';
import { getDefaultConfig, getRefElem } from '../table/util';
import GanttViewBodyComponent from './gantt-body';
import GanttViewFooterComponent from './gantt-footer';
import GanttViewHeaderComponent from './gantt-header';
import { AsGanttDependencyType } from './types/gantt';
import {
  getTaskBarLeft,
  getTaskBarWidth,
  getTaskType,
  hasMilestoneTask,
  hasSubviewTask,
} from './util';

interface CpmLink extends AsGanttPropTypes.Link {
  raw: AsGanttPropTypes.Link;
}

interface CpmItem {
  duration: number;
  EF: number;
  ES: number;
  incoming: CpmLink[];
  indeg: number;
  LF: number;
  LS: number;
  outgoing: CpmLink[];
  row: any;
  rowid: string;
}

const { FinishToStart, StartToFinish, StartToStart, FinishToFinish } =
  AsGanttDependencyType;

const sourceType = 'gantt';
const secondMs = 1000;
const minuteMs = 1000 * 60;
const hourMs = 1000 * 60 * 60;
const dayMs = hourMs * 24;

function getTaskLinkKey(
  from: number | string,
  to: number | string,
  type?: AsGanttDependencyType,
) {
  return `${from}_${to}_${type || 0}`;
}

function createInternalData(): GanttViewInternalData {
  return {
    asTable: null,
    visibleColumn: [],
    startMaps: {},
    endMaps: {},
    chartMaps: {},
    todayDateMaps: {},
    elemStore: {},
    scrollXStore: {
      preloadSize: 0,
      offsetSize: 0,
      visibleSize: 0,
      visibleStartIndex: 0,
      visibleEndIndex: 0,
      startIndex: 0,
      endIndex: 0,
    },

    thumbDragOffset: 0,
    yThumbTop: 0,
    xThumbLeft: 0,
    lastScrollTop: 0,
    lastScrollLeft: 0,
  };
}

function createReactData(): GanttViewReactData {
  return {
    // 是否启用了横向 X 可视渲染方式加载
    scrollXLoad: false,
    // 是否启用了纵向 Y 可视渲染方式加载
    scrollYLoad: false,
    // 是否存在纵向滚动条
    overflowY: true,
    // 是否存在横向滚动条
    overflowX: true,
    // 纵向滚动条的宽度
    scrollbarWidth: 0,
    // 横向滚动条的高度
    scrollbarHeight: 0,

    // 最后滚动时间戳
    lastScrollTime: 0,
    lazScrollLoading: false,

    // 滚动条
    yThumbHeight: 0,
    xThumbWidth: 0,

    scrollVMLoading: false,
    scrollYHeight: 0,
    scrollYTop: 0,
    isScrollYBig: false,
    scrollXLeft: 0,
    scrollXWidth: 0,
    isScrollXBig: false,

    minViewDate: null,
    maxViewDate: null,
    tableData: [],
    tableColumn: [],
    headerGroups: [],

    viewCellWidth: 40,
  };
}

const { useFns, globalResize, globalEvents } = ArvinStudio;

const maxYHeight = 5e6;

export default defineComponent({
  name: 'GanttView',
  props: {
    prefixCls: String,
  },
  setup(props, context) {
    const xID = uniqueId();

    const $asGantt = inject(
      '$asGantt',
      {} as AsGanttConstructor & AsGanttPrivateMethods,
    );

    const ganttProps = $asGantt.props;
    const ganttReactData = $asGantt.reactData;
    const ganttInternalData = $asGantt.internalData;

    const {
      computeDateFormat,
      computeTaskBarOpts,
      computeTaskViewOpts,
      computeStartField,
      computeEndField,
      computeTypeField,
      computeScrollbarOpts,
      computeScaleUnit,
      computeWeekScale,
      computeMinScale,
      computeTaskNowLineOpts,
      computeScaleStep,
      computeIsVScrollbar,
    } = $asGantt.getComputeMaps();

    const refElem = ref<HTMLDivElement>();

    const refScrollXVirtualElem = ref<HTMLDivElement>();
    const refScrollYVirtualElem = ref<HTMLDivElement>();
    const refScrollXHandleElem = ref<HTMLDivElement>();
    const refScrollXLeftCornerElem = ref<HTMLDivElement>();
    const refScrollXRightCornerElem = ref<HTMLDivElement>();
    const refScrollYHandleElem = ref<HTMLDivElement>();
    const refScrollYTopCornerElem = ref<HTMLDivElement>();
    const refScrollXWrapperElem = ref<HTMLDivElement>();
    const refScrollYWrapperElem = ref<HTMLDivElement>();
    const refScrollYBottomCornerElem = ref<HTMLDivElement>();
    const refScrollXSpaceElem = ref<HTMLDivElement>();
    const refScrollYSpaceElem = ref<HTMLDivElement>();

    const refColInfoElem = ref<HTMLDivElement>();

    const reactData = reactive(createReactData());
    const internalData = createInternalData();

    const refMaps: GanttViewPrivateRef = {
      refElem,
      refScrollXHandleElem,
      refScrollYHandleElem,
    };

    const computeGanttIsVScrollbar = computed(() => {
      const isVScrollbar = computeIsVScrollbar.value;
      return isVScrollbar;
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

    const computeScrollXVisible = computed(() => {
      const scrollbarOpts = computeScrollbarOpts.value;
      const scrollbarXOpts = computeScrollbarXOpts.value;
      return getDefaultConfig(scrollbarXOpts.visible, scrollbarOpts.visible);
    });

    const computeScrollYVisible = computed(() => {
      const scrollbarOpts = computeScrollbarOpts.value;
      const scrollbarYOpts = computeScrollbarYOpts.value;
      return getDefaultConfig(scrollbarYOpts.visible, scrollbarOpts.visible);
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

    const computeScrollbarWrapperClss = computed(() => {
      const { yThumbHeight, xThumbWidth } = reactData;
      const scrollbarOpts = computeScrollbarOpts.value;
      const scrollbarXToTop = computeScrollbarXToTop.value;
      const scrollbarYToLeft = computeScrollbarYToLeft.value;
      const scrollXVisible = computeScrollXVisible.value;
      const scrollYVisible = computeScrollYVisible.value;
      return clsx(
        [
          `${props.prefixCls}-scrollbar`,
          'is--virtual',
          scrollbarOpts.fluentOverlay
            ? 'is--fluent-overlay'
            : 'is--default-mode',
          `ov-x--${scrollXVisible === false ? 'hidden' : 'visible'}`,
          `ov-y--${scrollYVisible === false ? 'hidden' : 'visible'}`,
          `sx-pos--${scrollbarXToTop ? 'top' : 'bottom'}`,
          `sy-pos--${scrollbarYToLeft ? 'left' : 'right'}`,
        ],
        {
          'overflow-y': yThumbHeight,
          'overflow-x': xThumbWidth,
        },
      );
    });

    const computeScaleDateList = computed(() => {
      const { minViewDate, maxViewDate } = reactData;
      const taskViewOpts = computeTaskViewOpts.value;
      const minScale = computeMinScale.value;
      const scaleStep = computeScaleStep.value;
      const { gridding } = taskViewOpts;
      const dateList: Date[] = [];
      if (!minScale || !minViewDate || !maxViewDate) {
        return dateList;
      }
      const { type, startDay } = minScale;

      let leftSize = -(
        ganttReactData.currLeftSpacing +
        toNumber(gridding ? gridding.leftSpacing || 0 : 0)
      );
      let rightSize =
        ganttReactData.currRightSpacing +
        toNumber(gridding ? gridding.rightSpacing || 0 : 0);
      if (scaleStep > 0) {
        leftSize *= scaleStep;
        rightSize *= scaleStep;
      }
      switch (type) {
        case 'date':
        case 'day': {
          let currDate = getWhatDay(minViewDate, leftSize, 'first');
          const endDate = getWhatDay(maxViewDate, rightSize, 'first');
          while (currDate <= endDate) {
            const itemDate = currDate;
            dateList.push(itemDate);
            currDate = getWhatDay(currDate, scaleStep);
          }
          break;
        }
        case 'hour': {
          let currDate = getWhatHours(minViewDate, leftSize, 'first');
          const endDate = getWhatHours(maxViewDate, rightSize, 'first');
          while (currDate <= endDate) {
            const itemDate = currDate;
            dateList.push(itemDate);
            currDate = getWhatHours(currDate, scaleStep);
          }
          break;
        }
        case 'minute': {
          let currDate = getWhatMinutes(minViewDate, leftSize, 'first');
          const endDate = getWhatMinutes(maxViewDate, rightSize, 'first');
          while (currDate <= endDate) {
            const itemDate = currDate;
            dateList.push(itemDate);
            currDate = getWhatMinutes(currDate, scaleStep);
          }
          break;
        }
        case 'month': {
          let currDate = getWhatMonth(minViewDate, leftSize, 'first');
          const endDate = getWhatMonth(maxViewDate, rightSize, 'first');
          while (currDate <= endDate) {
            const itemDate = currDate;
            dateList.push(itemDate);
            currDate = getWhatMonth(currDate, scaleStep);
          }
          break;
        }
        case 'quarter': {
          let currDate = getWhatQuarter(minViewDate, leftSize, 'first');
          const endDate = getWhatQuarter(maxViewDate, rightSize, 'first');
          while (currDate <= endDate) {
            const itemDate = currDate;
            dateList.push(itemDate);
            currDate = getWhatQuarter(currDate, scaleStep);
          }
          break;
        }
        case 'second': {
          let currDate = getWhatSeconds(minViewDate, leftSize, 'first');
          const endDate = getWhatSeconds(maxViewDate, rightSize, 'first');
          while (currDate <= endDate) {
            const itemDate = currDate;
            dateList.push(itemDate);
            currDate = getWhatSeconds(currDate, scaleStep);
          }
          break;
        }
        case 'week': {
          let currDate = getWhatWeek(minViewDate, leftSize, startDay, startDay);
          const endDate = getWhatWeek(
            maxViewDate,
            rightSize,
            startDay,
            startDay,
          );
          while (currDate <= endDate) {
            const itemDate = currDate;
            dateList.push(itemDate);
            currDate = getWhatWeek(currDate, scaleStep);
          }
          break;
        }
        case 'year': {
          let currDate = getWhatYear(minViewDate, leftSize, 'first');
          const endDate = getWhatYear(maxViewDate, rightSize, 'first');
          while (currDate <= endDate) {
            const itemDate = currDate;
            dateList.push(itemDate);
            currDate = getWhatYear(currDate, scaleStep);
          }
          break;
        }
      }
      return dateList;
    });

    const computeNowLineLeft = computed(() => {
      const { minViewDate, maxViewDate, viewCellWidth } = reactData;
      const { visibleColumn, todayDateMaps } = internalData;
      const minScale = computeMinScale.value;
      const taskViewOpts = computeTaskViewOpts.value;
      const taskNowLineOpts = computeTaskNowLineOpts.value;
      const { showNowLine } = taskViewOpts;
      const { mode } = taskNowLineOpts;
      const { nowTime } = ganttReactData;

      // 此刻线
      let nlLeft = 0;
      if (
        showNowLine &&
        minScale &&
        minViewDate &&
        maxViewDate &&
        nowTime >= minViewDate.getTime() &&
        nowTime <= maxViewDate.getTime()
      ) {
        const todayValue = todayDateMaps[minScale.type];
        const todayDate = toStringDate(todayValue);
        let currCol: AsGanttDefines.ViewColumn | null = null;
        let nextCol: AsGanttDefines.ViewColumn | null = null;
        for (let i = 0; i < visibleColumn.length; i++) {
          const column = visibleColumn[i];
          const { startDateObj, endDateObj } = column!;
          if (startDateObj.date <= todayDate && endDateObj.date >= todayDate) {
            currCol = column as any;
            nlLeft = i * viewCellWidth;
            nextCol = visibleColumn[i + 1] as any;
            break;
          }
        }
        switch (mode) {
          case 'center': {
            nlLeft += viewCellWidth / 2;

            break;
          }
          case 'end': {
            nlLeft += viewCellWidth - 1;

            break;
          }
          case 'progress': {
            if (currCol && nextCol) {
              const currTime = currCol.dateObj.date.getTime();
              const offsetTime = nowTime - currTime;
              const nowProgress = Math.max(
                0,
                Math.min(
                  1,
                  offsetTime / (nextCol.dateObj.date.getTime() - currTime),
                ),
              );
              nlLeft += nowProgress * viewCellWidth;
            }

            break;
          }
          // No default
        }
      }
      return nlLeft;
    });

    const computeMaps: GanttViewPrivateComputed = {
      computeScrollXHeight,
      computeScrollYWidth,
      computeScrollXVisible,
      computeScrollYVisible,
      computeScrollXAutoHide,
      computeScrollYAutoHide,
      computeScrollbarXToTop,
      computeScrollbarYToLeft,
      computeScaleDateList,
      computeNowLineLeft,
    };

    const $asGanttView = {
      xID,
      props,
      context,
      internalData,
      reactData,
      getRefMaps: () => refMaps,
      getComputeMaps: () => computeMaps,
    } as unknown as AsGanttViewConstructor & AsGanttViewPrivateMethods;

    const {
      refTrackXElem,
      refTrackYElem,
      refThumbXElem,
      refThumbYElem,
      updateThumbSize,
      updateThumbOffset,
      clickTrackXEvent,
      clickTrackYEvent,
      pointerdownThumbXEvent,
      pointermoveThumbXEvent,
      cleatPointerThumbEvent,
      pointerdownThumbYEvent,
      pointermoveThumbYEvent,
    } = useFns.useInitVScrollbar($asGanttView);

    const parseStringDate = (dateValue: any) => {
      const dateFormat = computeDateFormat.value;
      return toStringDate(dateValue, dateFormat);
    };

    const updateTodayData = () => {
      const { taskScaleList } = ganttReactData;
      const minScale = computeMinScale.value;
      if (minScale) {
        const weekScale = taskScaleList.find((item) => item.type === 'week');
        const isMinWeek = minScale.type === 'week';
        const itemDate = new Date();
        let [yyyy, M, MM, dd, HH, mm, ss] = toDateString(
          itemDate,
          'yyyy-M-MM-dd-HH-mm-ss',
        ).split('-', 7);
        const e = itemDate.getDay();
        const E = e + 1;
        const q = Math.ceil((itemDate.getMonth() + 1) / 3);
        const W = `${getYearWeek(itemDate, weekScale ? weekScale.startDay : undefined)}`;
        if (isMinWeek && checkWeekOfsetYear(W, M!)) {
          yyyy = `${Number(yyyy) + 1}`;
          M = '1';
          MM = `0${M}`;
        }
        ganttReactData.nowTime = itemDate.getTime();
        internalData.todayDateMaps = {
          year: yyyy!,
          quarter: `${yyyy}_q${q}`,
          month: `${yyyy}_${MM}`,
          week: `${yyyy}_W${W}`,
          day: `${yyyy}_${MM}_${dd}_E${E}`,
          date: `${yyyy}_${MM}_${dd}`,
          hour: `${yyyy}_${MM}_${dd}_${HH}`,
          minute: `${yyyy}_${MM}_${dd}_${HH}_${mm}`,
          second: `${yyyy}_${MM}_${dd}_${HH}_${mm}_${ss}`,
        };
      }
    };

    const handleColumnHeader = () => {
      const { taskScaleList } = ganttReactData;
      const scaleUnit = computeScaleUnit.value;
      const minScale = computeMinScale.value;
      const weekScale = computeWeekScale.value;
      const scaleDateList = computeScaleDateList.value;
      const scaleStep = computeScaleStep.value;
      const weekStartDay = weekScale ? weekScale.startDay : undefined;
      const fullCols: AsGanttDefines.ViewColumn[] = [];
      const groupCols: AsGanttDefines.GroupColumn[] = [];

      if (minScale && scaleUnit && scaleDateList.length > 0) {
        const renderListMaps: Record<
          AsGanttDefines.ColumnScaleType,
          AsGanttDefines.ViewColumn[]
        > = {
          year: [],
          quarter: [],
          month: [],
          week: [],
          day: [],
          date: [],
          hour: [],
          minute: [],
          second: [],
        };
        const tempTypeMaps: Record<
          AsGanttDefines.ColumnScaleType,
          Record<string, AsGanttDefines.ViewColumn>
        > = {
          year: {},
          quarter: {},
          month: {},
          week: {},
          day: {},
          date: {},
          hour: {},
          minute: {},
          second: {},
        };
        const isMinWeek = minScale.type === 'week';

        const handleData = (
          type: AsGanttDefines.ColumnScaleType,
          colMaps: Record<
            AsGanttDefines.ColumnScaleType,
            AsGanttDefines.ViewColumn
          >,
          minCol: AsGanttDefines.ViewColumn,
        ) => {
          if (minScale.type === type) {
            return;
          }
          const currCol = colMaps[type];
          const currKey = `${currCol.field}`;
          let currGpCol = tempTypeMaps[type][currKey];
          if (!currGpCol) {
            currGpCol = currCol;
            tempTypeMaps[type][currKey] = currGpCol;
            renderListMaps[type].push(currGpCol);
          }
          if (currGpCol) {
            if (!currGpCol.children) {
              currGpCol.children = [];
            }
            currGpCol.children.push(minCol);
          }
        };

        const createDateObj = (date: Date) => {
          let [yy, yyyy, M, MM, d, dd, H, HH, m, mm, s, ss] = toDateString(
            date,
            'yy-yyyy-M-MM-d-dd-H-HH-m-mm-s-ss',
          ).split('-', 12);
          const e = date.getDay();
          const E = e + 1;
          const q = Math.ceil((date.getMonth() + 1) / 3);
          const W = `${getYearWeek(date, weekScale ? weekScale.startDay : undefined)}`;
          const WW = padStart(W, 2, '0');
          if (isMinWeek && checkWeekOfsetYear(W, M!)) {
            yyyy = `${Number(yyyy) + 1}`;
            M = '1';
            MM = `0${M}`;
          }
          return {
            date,
            yy,
            yyyy,
            M,
            MM,
            d,
            dd,
            H,
            HH,
            m,
            mm,
            s,
            ss,
            q,
            W,
            WW,
            E,
            e,
          };
        };

        for (const itemDate of scaleDateList) {
          const dateObj: AsGanttDefines.ScaleDateObj = createDateObj(
            itemDate,
          ) as any;
          const { yyyy, MM, dd, HH, mm, ss, q, W, E } = dateObj;
          const startDateObj = dateObj;
          const colMaps: Record<
            AsGanttDefines.ColumnScaleType,
            AsGanttDefines.ViewColumn
          > = {
            year: {
              field: yyyy,
              title: yyyy,
              dateObj,
              startDateObj,
              endDateObj:
                scaleStep > 1
                  ? (createDateObj(getWhatYear(itemDate, scaleStep - 1)) as any)
                  : startDateObj,
            },
            quarter: {
              field: `${yyyy}_q${q}`,
              title: `${q}`,
              dateObj,
              startDateObj,
              endDateObj:
                scaleStep > 1
                  ? (createDateObj(
                      getWhatQuarter(itemDate, scaleStep - 1),
                    ) as any)
                  : startDateObj,
            },
            month: {
              field: `${yyyy}_${MM}`,
              title: MM,
              dateObj,
              startDateObj,
              endDateObj:
                scaleStep > 1
                  ? (createDateObj(
                      getWhatMonth(itemDate, scaleStep - 1),
                    ) as any)
                  : startDateObj,
            },
            week: {
              field: `${yyyy}_W${W}`,
              title: `${W}`,
              dateObj,
              startDateObj,
              endDateObj:
                scaleStep > 1
                  ? (createDateObj(
                      getWhatWeek(
                        itemDate,
                        scaleStep - 1,
                        weekStartDay,
                        weekStartDay,
                      ),
                    ) as any)
                  : startDateObj,
            },
            day: {
              field: `${yyyy}_${MM}_${dd}_E${E}`,
              title: `${E}`,
              dateObj,
              startDateObj,
              endDateObj:
                scaleStep > 1
                  ? (createDateObj(getWhatDay(itemDate, scaleStep - 1)) as any)
                  : startDateObj,
            },
            date: {
              field: `${yyyy}_${MM}_${dd}`,
              title: dd,
              dateObj,
              startDateObj,
              endDateObj:
                scaleStep > 1
                  ? (createDateObj(getWhatDay(itemDate, scaleStep - 1)) as any)
                  : startDateObj,
            },
            hour: {
              field: `${yyyy}_${MM}_${dd}_${HH}`,
              title: HH,
              dateObj,
              startDateObj,
              endDateObj:
                scaleStep > 1
                  ? (createDateObj(
                      getWhatHours(itemDate, scaleStep - 1),
                    ) as any)
                  : startDateObj,
            },
            minute: {
              field: `${yyyy}_${MM}_${dd}_${HH}_${mm}`,
              title: mm,
              dateObj,
              startDateObj,
              endDateObj:
                scaleStep > 1
                  ? (createDateObj(
                      getWhatMinutes(itemDate, scaleStep - 1),
                    ) as any)
                  : startDateObj,
            },
            second: {
              field: `${yyyy}_${MM}_${dd}_${HH}_${mm}_${ss}`,
              title: ss,
              dateObj,
              startDateObj,
              endDateObj:
                scaleStep > 1
                  ? (createDateObj(
                      getWhatSeconds(itemDate, scaleStep - 1),
                    ) as any)
                  : startDateObj,
            },
          };
          const minCol = colMaps[minScale.type];

          if (minScale.level < 19) {
            handleData('year', colMaps, minCol);
          }
          if (minScale.level < 17) {
            handleData('quarter', colMaps, minCol);
          }
          if (minScale.level < 15) {
            handleData('month', colMaps, minCol);
          }
          if (minScale.level < 13) {
            handleData('week', colMaps, minCol);
          }
          if (minScale.level < 11) {
            handleData('day', colMaps, minCol);
          }
          if (minScale.level < 9) {
            handleData('date', colMaps, minCol);
          }
          if (minScale.level < 7) {
            handleData('hour', colMaps, minCol);
          }
          if (minScale.level < 5) {
            handleData('minute', colMaps, minCol);
          }
          if (minScale.level < 3) {
            handleData('second', colMaps, minCol);
          }

          fullCols.push(minCol);
        }

        taskScaleList.forEach((scaleItem) => {
          if (scaleItem.type === minScale.type) {
            groupCols.push({
              scaleItem,
              columns: fullCols,
            });
            return;
          }
          const list = renderListMaps[scaleItem.type] || [];
          if (list) {
            list.forEach((item) => {
              item.childCount = item.children ? item.children.length : 0;
              item.children = undefined;
            });
          }
          groupCols.push({
            scaleItem,
            columns: list,
          });
        });
      }

      return {
        fullCols,
        groupCols,
      };
    };

    /**
     * 判断周的年份是否跨年
     */
    const checkWeekOfsetYear = (W: number | string, M: number | string) => {
      return `${W}` === '1' && `${M}` === '12';
    };

    /**
     * 周维度，由于年份和第几周是冲突的行为，所以需要特殊处理，判断是否跨年，例如
     * '2024-12-31' 'yyyy-MM-dd W' >> '2024-12-31 1'
     * '2025-01-01' 'yyyy-MM-dd W' >> '2025-01-01 1'
     */
    const parseWeekObj = (date: any, firstDay?: 0 | 1 | 2 | 3 | 4 | 5 | 6) => {
      const currDate = toStringDate(date);
      let yyyy = currDate.getFullYear();
      const month = currDate.getMonth();
      const weekNum = getYearWeek(currDate, firstDay);
      if (checkWeekOfsetYear(weekNum, month + 1)) {
        yyyy++;
      }
      return {
        yyyy,
        W: weekNum,
      };
    };

    const createChartRender = (fullCols: AsGanttDefines.ViewColumn[]) => {
      const minScale = computeMinScale.value;
      const scaleStep = computeScaleStep.value;
      const scaleUnit = computeScaleUnit.value;
      const weekScale = computeWeekScale.value;
      const dateFormat = computeDateFormat.value;
      if (minScale) {
        const currRatio = scaleStep > 1 ? 1 / scaleStep : 0;
        switch (scaleUnit) {
          case 'date':
          case 'day': {
            const renderFormat = 'yyyy-MM-dd';
            const showActualProgress = /H|m|s|S/.test(dateFormat);
            const indexMaps: Record<string, number> = {};
            fullCols.forEach(({ dateObj }, i) => {
              const currStr = toDateString(dateObj.date, renderFormat);
              indexMaps[currStr] = i;
              if (currRatio) {
                let currStep = scaleStep - 1;
                while (currStep) {
                  const currStr = toDateString(
                    getWhatDay(dateObj.date, scaleStep - currStep),
                    renderFormat,
                  );
                  indexMaps[currStr] = i + (scaleStep - currStep) * currRatio;
                  currStep--;
                }
              }
            });
            return (startValue: any, endValue: any) => {
              const startValDate = parseStringDate(startValue);
              const endValDate = parseStringDate(endValue);
              const startStr = toDateString(startValDate, renderFormat);
              const startDate = showActualProgress
                ? startValDate
                : getWhatDay(startValDate, 0, 'first');
              const startFirstDate = getWhatDay(startDate, 0, 'first');
              const endStr = toDateString(endValDate, renderFormat);
              const endDate = showActualProgress
                ? endValDate
                : getWhatDay(endValDate, 0, 'last');
              const endFirstDate = getWhatDay(endDate, 0, 'first');
              // 当前是天维度，当指定解析格式精确到时分秒豪秒时，显示实际进度
              let startSubtractSize = 0;
              let endSubtractSize = 1;
              if (showActualProgress) {
                startSubtractSize =
                  (startDate.getTime() - startFirstDate.getTime()) / dayMs;
                endSubtractSize =
                  (endDate.getTime() - endFirstDate.getTime()) / dayMs;
                if (currRatio) {
                  startSubtractSize *= currRatio;
                  endSubtractSize *= currRatio;
                }
              }
              const offsetLeftSize =
                (indexMaps[startStr] || 0) + startSubtractSize;
              return {
                offsetLeftSize,
                offsetWidthSize:
                  (indexMaps[endStr] || 0) - offsetLeftSize + endSubtractSize,
              };
            };
          }
          case 'hour': {
            const renderFormat = 'yyyy-MM-dd HH';
            const showActualProgress = /m|s|S/.test(dateFormat);
            const indexMaps: Record<string, number> = {};
            fullCols.forEach(({ dateObj }, i) => {
              const currStr = toDateString(dateObj.date, renderFormat);
              indexMaps[currStr] = i;
              if (currRatio) {
                let currStep = scaleStep - 1;
                while (currStep) {
                  const currStr = toDateString(
                    getWhatHours(dateObj.date, scaleStep - currStep),
                    renderFormat,
                  );
                  indexMaps[currStr] = i + (scaleStep - currStep) * currRatio;
                  currStep--;
                }
              }
            });
            return (startValue: any, endValue: any) => {
              const startValDate = parseStringDate(startValue);
              const endValDate = parseStringDate(endValue);
              const startStr = toDateString(startValDate, renderFormat);
              const startDate = showActualProgress
                ? startValDate
                : getWhatHours(startValDate, 0, 'first');
              const startFirstDate = getWhatHours(startDate, 0, 'first');
              const endStr = toDateString(endValDate, renderFormat);
              const endDate = showActualProgress
                ? endValDate
                : getWhatHours(endValDate, 0, 'last');
              const endFirstDate = getWhatHours(endDate, 0, 'first');
              // 当前是小时维度，当指定解析格式精确到分秒豪秒时，显示实际进度
              let startSubtractSize = 0;
              let endSubtractSize = 1;
              if (showActualProgress) {
                startSubtractSize =
                  (startDate.getTime() - startFirstDate.getTime()) / hourMs;
                endSubtractSize =
                  (endDate.getTime() - endFirstDate.getTime()) / hourMs;
                if (currRatio) {
                  startSubtractSize *= currRatio;
                  endSubtractSize *= currRatio;
                }
              }
              const offsetLeftSize =
                (indexMaps[startStr] || 0) + startSubtractSize;
              return {
                offsetLeftSize,
                offsetWidthSize:
                  (indexMaps[endStr] || 0) - offsetLeftSize + endSubtractSize,
              };
            };
          }
          case 'minute': {
            const renderFormat = 'yyyy-MM-dd HH:mm';
            const showActualProgress = /s|S/.test(dateFormat);
            const indexMaps: Record<string, number> = {};
            fullCols.forEach(({ dateObj }, i) => {
              const currStr = toDateString(dateObj.date, renderFormat);
              indexMaps[currStr] = i;
              if (currRatio) {
                let currStep = scaleStep - 1;
                while (currStep) {
                  const currStr = toDateString(
                    getWhatMinutes(dateObj.date, scaleStep - currStep),
                    renderFormat,
                  );
                  indexMaps[currStr] = i + (scaleStep - currStep) * currRatio;
                  currStep--;
                }
              }
            });
            return (startValue: any, endValue: any) => {
              const startValDate = parseStringDate(startValue);
              const endValDate = parseStringDate(endValue);
              const startStr = toDateString(startValDate, renderFormat);
              const startDate = showActualProgress
                ? startValDate
                : getWhatMinutes(startValDate, 0, 'first');
              const startFirstDate = getWhatMinutes(startDate, 0, 'first');
              const endStr = toDateString(endValDate, renderFormat);
              const endDate = showActualProgress
                ? endValDate
                : getWhatMinutes(endValDate, 0, 'last');
              const endFirstDate = getWhatMinutes(endDate, 0, 'first');
              // 当前是分钟维度，当指定解析格式精确到秒豪秒时，显示实际进度
              let startSubtractSize = 0;
              let endSubtractSize = 1;
              if (showActualProgress) {
                startSubtractSize =
                  (startDate.getTime() - startFirstDate.getTime()) / minuteMs;
                endSubtractSize =
                  (endDate.getTime() - endFirstDate.getTime()) / minuteMs;
                if (currRatio) {
                  startSubtractSize *= currRatio;
                  endSubtractSize *= currRatio;
                }
              }
              const offsetLeftSize =
                (indexMaps[startStr] || 0) + startSubtractSize;
              return {
                offsetLeftSize,
                offsetWidthSize:
                  (indexMaps[endStr] || 0) - offsetLeftSize + endSubtractSize,
              };
            };
          }
          case 'month': {
            const renderFormat = 'yyyy-MM';
            const showActualProgress = /d|H|m|ss|S/.test(dateFormat);
            const indexMaps: Record<string, number> = {};
            fullCols.forEach(({ dateObj }, i) => {
              const currStr = toDateString(dateObj.date, renderFormat);
              indexMaps[currStr] = i;
              if (currRatio) {
                let currStep = scaleStep - 1;
                while (currStep) {
                  const currStr = toDateString(
                    getWhatMonth(dateObj.date, scaleStep - currStep),
                    renderFormat,
                  );
                  indexMaps[currStr] = i + (scaleStep - currStep) * currRatio;
                  currStep--;
                }
              }
            });
            return (startValue: any, endValue: any) => {
              const startValDate = parseStringDate(startValue);
              const endValDate = parseStringDate(endValue);
              const startStr = toDateString(startValDate, renderFormat);
              const startDate = showActualProgress
                ? startValDate
                : getWhatMonth(startValDate, 0, 'first');
              const startFirstDate = getWhatMonth(startValDate, 0, 'first');
              const endStr = toDateString(endValDate, renderFormat);
              const endDate = showActualProgress
                ? endValDate
                : getWhatMonth(endValDate, 0, 'last');
              const endFirstDate = getWhatMonth(endDate, 0, 'first');
              // 当前是月维度，当指定解析格式精确到天时，显示实际进度
              let startSubtractSize = 0;
              let endSubtractSize = 1;
              if (showActualProgress) {
                // 按月天数比计算
                const smDaySize = getDayOfMonth(startDate, 0);
                startSubtractSize =
                  (startDate.getTime() - startFirstDate.getTime()) /
                  dayMs /
                  smDaySize;
                const emDaySize = getDayOfMonth(endDate, 0);
                endSubtractSize =
                  (endDate.getTime() - endFirstDate.getTime()) /
                  dayMs /
                  emDaySize;
                if (currRatio) {
                  startSubtractSize *= currRatio;
                  endSubtractSize *= currRatio;
                }
              }
              const offsetLeftSize =
                (indexMaps[startStr] || 0) + startSubtractSize;
              return {
                offsetLeftSize,
                offsetWidthSize:
                  (indexMaps[endStr] || 0) - offsetLeftSize + endSubtractSize,
              };
            };
          }
          case 'quarter': {
            const showActualProgress = /M|d|H|m|ss|S/.test(dateFormat);
            const renderFormat = 'yyyy-q';
            const indexMaps: Record<string, number> = {};
            fullCols.forEach(({ dateObj }, i) => {
              const currStr = toDateString(dateObj.date, renderFormat);
              indexMaps[currStr] = i;
              if (currRatio) {
                let currStep = scaleStep - 1;
                while (currStep) {
                  const currStr = toDateString(
                    getWhatQuarter(dateObj.date, scaleStep - currStep),
                    renderFormat,
                  );
                  indexMaps[currStr] = i + (scaleStep - currStep) * currRatio;
                  currStep--;
                }
              }
            });
            return (startValue: any, endValue: any) => {
              const startValDate = parseStringDate(startValue);
              const endValDate = parseStringDate(endValue);
              const startStr = toDateString(startValDate, renderFormat);
              const startDate = showActualProgress
                ? startValDate
                : getWhatQuarter(startValDate, 0, 'first');
              const startFirstDate = getWhatQuarter(startValDate, 0, 'first');
              const endStr = toDateString(endValDate, renderFormat);
              const endDate = showActualProgress
                ? endValDate
                : getWhatQuarter(endValDate, 0, 'last');
              const endFirstDate = getWhatQuarter(endDate, 0, 'first');
              // 当前是季度维度，当指定解析格式精确到天时，显示实际进度
              let startSubtractSize = 0;
              let endSubtractSize = 1;
              if (showActualProgress) {
                // 按季度天数比计算
                const sqDaySize = getDayOfQuarter(startDate, 0);
                startSubtractSize =
                  (startDate.getTime() - startFirstDate.getTime()) /
                  dayMs /
                  sqDaySize;
                const eqDaySize = getDayOfQuarter(endDate, 0);
                endSubtractSize =
                  (endDate.getTime() - endFirstDate.getTime()) /
                  dayMs /
                  eqDaySize;
                if (currRatio) {
                  startSubtractSize *= currRatio;
                  endSubtractSize *= currRatio;
                }
              }
              const offsetLeftSize =
                (indexMaps[startStr] || 0) + startSubtractSize;
              return {
                offsetLeftSize,
                offsetWidthSize:
                  (indexMaps[endStr] || 0) - offsetLeftSize + endSubtractSize,
              };
            };
          }
          case 'second': {
            const renderFormat = 'yyyy-MM-dd HH:mm:ss';
            const showActualProgress = /S/.test(dateFormat);
            const indexMaps: Record<string, number> = {};
            fullCols.forEach(({ dateObj }, i) => {
              const currStr = toDateString(dateObj.date, renderFormat);
              indexMaps[currStr] = i;
              if (currRatio) {
                let currStep = scaleStep - 1;
                while (currStep) {
                  const currStr = toDateString(
                    getWhatSeconds(dateObj.date, scaleStep - currStep),
                    renderFormat,
                  );
                  indexMaps[currStr] = i + (scaleStep - currStep) * currRatio;
                  currStep--;
                }
              }
            });
            return (startValue: any, endValue: any) => {
              const startValDate = parseStringDate(startValue);
              const endValDate = parseStringDate(endValue);
              const startStr = toDateString(startValDate, renderFormat);
              const startDate = showActualProgress
                ? startValDate
                : getWhatSeconds(startValDate, 0, 'first');
              const startFirstDate = getWhatSeconds(startDate, 0, 'first');
              const endStr = toDateString(endValDate, renderFormat);
              const endDate = showActualProgress
                ? endValDate
                : getWhatSeconds(endValDate, 0, 'last');
              const endFirstDate = getWhatSeconds(endDate, 0, 'first');
              // 当前是秒维度，当指定解析格式精确到豪秒时，显示实际进度
              let startSubtractSize = 0;
              let endSubtractSize = 1;
              if (showActualProgress) {
                startSubtractSize =
                  (startDate.getTime() - startFirstDate.getTime()) / secondMs;
                endSubtractSize =
                  (endDate.getTime() - endFirstDate.getTime()) / secondMs;
                if (currRatio) {
                  startSubtractSize *= currRatio;
                  endSubtractSize *= currRatio;
                }
              }
              const offsetLeftSize =
                (indexMaps[startStr] || 0) + startSubtractSize;
              return {
                offsetLeftSize,
                offsetWidthSize:
                  (indexMaps[endStr] || 0) - offsetLeftSize + endSubtractSize,
              };
            };
          }
          case 'week': {
            const weekStartDay = weekScale ? weekScale.startDay : undefined;
            const showActualProgress = /d|H|m|s|S/.test(dateFormat);
            const indexMaps: Record<string, number> = {};
            fullCols.forEach(({ dateObj }, i) => {
              const currStr = `${dateObj.yyyy}-${dateObj.W}`;
              indexMaps[currStr] = i;
              if (currRatio) {
                let currStep = scaleStep - 1;
                while (currStep) {
                  const offsetDate = getWhatWeek(
                    dateObj.date,
                    scaleStep - currStep,
                    weekStartDay,
                    weekStartDay,
                  );
                  let [yyyy, M] = toDateString(
                    offsetDate,
                    'yyyy-M-MM-dd-HH-mm-ss',
                  ).split('-', 2);
                  const W = `${getYearWeek(offsetDate, weekScale ? weekScale.startDay : undefined)}`;
                  if (checkWeekOfsetYear(W, M!)) {
                    yyyy = `${Number(yyyy) + 1}`;
                  }
                  const currStr = `${yyyy}-${W}`;
                  indexMaps[currStr] = i + (scaleStep - currStep) * currRatio;
                  currStep--;
                }
              }
            });
            return (startValue: any, endValue: any) => {
              const startValDate = parseStringDate(startValue);
              const endValDate = parseStringDate(endValue);
              const startDate = showActualProgress
                ? startValDate
                : getWhatWeek(startValDate, 0, 'first', weekStartDay);
              const startWeekObj = parseWeekObj(startDate, weekStartDay);
              const startStr = `${startWeekObj.yyyy}-${startWeekObj.W}`;
              const startFirstDate = getWhatWeek(
                startDate,
                0,
                'first',
                weekStartDay,
              );
              const endDate = showActualProgress
                ? endValDate
                : getWhatWeek(endValDate, 0, 'first', weekStartDay);
              const endWeekObj = parseWeekObj(endDate, weekStartDay);
              const endStr = `${endWeekObj.yyyy}-${endWeekObj.W}`;
              const endFirstDate = getWhatWeek(
                endDate,
                0,
                'first',
                weekStartDay,
              );
              // 当前是周维度，当指定解析格式精确到天时，显示实际进度
              let startSubtractSize = 0;
              let endSubtractSize = 1;
              if (showActualProgress) {
                // 按周天数比计算
                startSubtractSize =
                  (startDate.getTime() - startFirstDate.getTime()) / dayMs / 7;
                endSubtractSize =
                  (endDate.getTime() - endFirstDate.getTime()) / dayMs / 7;
                if (currRatio) {
                  startSubtractSize *= currRatio;
                  endSubtractSize *= currRatio;
                }
              }
              const offsetLeftSize =
                (indexMaps[startStr] || 0) + startSubtractSize;
              return {
                offsetLeftSize,
                offsetWidthSize:
                  (indexMaps[endStr] || 0) - offsetLeftSize + endSubtractSize,
              };
            };
          }
          case 'year': {
            const showActualProgress = /M|d|H|m|s|S/.test(dateFormat);
            const renderFormat = 'yyyy';
            const indexMaps: Record<string, number> = {};
            fullCols.forEach(({ dateObj }, i) => {
              const currStr = toDateString(dateObj.date, 'yyyy');
              indexMaps[currStr] = i;
              if (currRatio) {
                let currStep = scaleStep - 1;
                while (currStep) {
                  const currStr = toDateString(
                    getWhatYear(dateObj.date, scaleStep - currStep),
                    renderFormat,
                  );
                  indexMaps[currStr] = i + (scaleStep - currStep) * currRatio;
                  currStep--;
                }
              }
            });
            return (startValue: any, endValue: any) => {
              const startValDate = parseStringDate(startValue);
              const endValDate = parseStringDate(endValue);
              const startStr = toDateString(startValDate, renderFormat);
              const startDate = showActualProgress
                ? startValDate
                : getWhatYear(startValDate, 0, 'first');
              const startFirstDate = getWhatYear(startValDate, 0, 'first');
              const endStr = toDateString(endValDate, renderFormat);
              const endDate = showActualProgress
                ? endValDate
                : getWhatYear(endValDate, 0, 'last');
              const endFirstDate = getWhatYear(endDate, 0, 'first');
              // 当前是年维度，当指定解析格式精确到天时，显示实际进度
              let startSubtractSize = 0;
              let endSubtractSize = 1;
              if (showActualProgress) {
                // 按年的天数比计算
                const syDaySize = getDayOfYear(startDate, 0);
                startSubtractSize =
                  (startDate.getTime() - startFirstDate.getTime()) /
                  dayMs /
                  syDaySize;
                const eyDaySize = getDayOfYear(endDate, 0);
                endSubtractSize =
                  (endDate.getTime() - endFirstDate.getTime()) /
                  dayMs /
                  eyDaySize;
                if (currRatio) {
                  startSubtractSize *= currRatio;
                  endSubtractSize *= currRatio;
                }
              }
              const offsetLeftSize =
                (indexMaps[startStr] || 0) + startSubtractSize;
              return {
                offsetLeftSize,
                offsetWidthSize:
                  (indexMaps[endStr] || 0) - offsetLeftSize + endSubtractSize,
              };
            };
          }
        }
      }
      return () => {
        return {
          offsetLeftSize: 0,
          offsetWidthSize: 0,
        };
      };
    };

    const handleParseColumn = () => {
      const ganttProps = $asGantt.props;
      const { treeConfig } = ganttProps;
      const { minViewDate, maxViewDate } = reactData;
      const { fullCols, groupCols } = handleColumnHeader();
      if (minViewDate && maxViewDate && fullCols.length > 0) {
        const $asTable = internalData.asTable;
        if ($asTable) {
          const startField = computeStartField.value;
          const endField = computeEndField.value;
          const typeField = computeTypeField.value;
          const { computeAggregateOpts, computeTreeOpts } =
            $asTable.getComputeMaps();
          const tableReactData = $asTable.reactData;
          const { isRowGroupStatus } = tableReactData;
          const tableInternalData = $asTable.internalData;
          const { afterFullData, afterTreeFullData, afterGroupFullData } =
            tableInternalData;
          const aggregateOpts = computeAggregateOpts.value;
          const treeOpts = computeTreeOpts.value;
          const { transform } = treeOpts;
          const childrenField = treeOpts.childrenField;

          const ctMaps: Record<string, AsGanttDefines.RowCacheItem> = {};
          const renderFn = createChartRender(fullCols);
          const handleParseRender = (row: any) => {
            const rowid = $asTable.getRowid(row);
            let startValue = get(row, startField);
            let endValue = get(row, endField);
            const renderTaskType = getTaskType(get(row, typeField));
            const isMilestone = hasMilestoneTask(renderTaskType);
            const isSubview = hasSubviewTask(renderTaskType);
            if (isMilestone) {
              if (!startValue) {
                startValue = endValue;
              }
              endValue = startValue;
            }
            if (isSubview) {
              ctMaps[rowid] = {
                row,
                rowid,
                oLeftSize: 0,
                oWidthSize: 0,
              };
            } else if (startValue && endValue) {
              const { offsetLeftSize, offsetWidthSize } = renderFn(
                startValue,
                endValue,
              );
              ctMaps[rowid] = {
                row,
                rowid,
                oLeftSize: offsetLeftSize,
                oWidthSize: offsetWidthSize,
              };
            }
          };

          if (isRowGroupStatus) {
            // 行分组
            const mapChildrenField = aggregateOpts.mapChildrenField;
            if (mapChildrenField) {
              eachTree(afterGroupFullData, handleParseRender, {
                children: mapChildrenField,
              });
            }
          } else if (treeConfig) {
            // 树结构
            eachTree(afterTreeFullData, handleParseRender, {
              children: transform ? treeOpts.mapChildrenField : childrenField,
            });
          } else {
            afterFullData.forEach(handleParseRender);
          }
          internalData.chartMaps = ctMaps;
        }
      }
      internalData.visibleColumn = fullCols;
      reactData.headerGroups = groupCols;
      updateTodayData();
      updateScrollXStatus();
      handleTableColumn();
    };

    const handleUpdateData = () => {
      const { linkList } = ganttReactData;
      const { treeConfig } = ganttProps;
      const { scrollXStore } = internalData;
      const $asTable = internalData.asTable;
      const sdMaps: Record<string, any> = {};
      const edMaps: Record<string, any> = {};
      let minDate: Date | null = null;
      let maxDate: Date | null = null;
      const allList: any[] = [];
      if ($asTable) {
        const startField = computeStartField.value;
        const endField = computeEndField.value;
        const typeField = computeTypeField.value;
        const { computeAggregateOpts, computeTreeOpts } =
          $asTable.getComputeMaps();
        const tableReactData = $asTable.reactData;
        const { isRowGroupStatus } = tableReactData;
        const tableInternalData = $asTable.internalData;
        const { afterFullData, afterTreeFullData, afterGroupFullData } =
          tableInternalData;
        const aggregateOpts = computeAggregateOpts.value;
        const treeOpts = computeTreeOpts.value;
        const { transform } = treeOpts;
        const childrenField = treeOpts.childrenField;

        const handleMinMaxData = (row: any) => {
          let startValue = get(row, startField);
          let endValue = get(row, endField);
          const typeValue = get(row, typeField);
          const isMilestone = hasMilestoneTask(typeValue);
          if (!startValue) {
            startValue = endValue;
          }
          if (isMilestone || !endValue) {
            endValue = startValue;
          }
          if (startValue) {
            const startDate = parseStringDate(startValue);
            if (!minDate || minDate.getTime() > startDate.getTime()) {
              minDate = startDate;
            }
          }
          if (endValue) {
            const endDate = parseStringDate(endValue);
            if (!maxDate || maxDate.getTime() < endDate.getTime()) {
              maxDate = endDate;
            }
          }
          allList.push(row);
        };

        if (isRowGroupStatus) {
          // 行分组
          const mapChildrenField = aggregateOpts.mapChildrenField;
          if (mapChildrenField) {
            eachTree(afterGroupFullData, handleMinMaxData, {
              children: mapChildrenField,
            });
          }
        } else if (treeConfig) {
          // 树结构
          eachTree(afterTreeFullData, handleMinMaxData, {
            children: transform ? treeOpts.mapChildrenField : childrenField,
          });
        } else {
          afterFullData.forEach(handleMinMaxData);
        }
      }
      scrollXStore.startIndex = 0;
      scrollXStore.endIndex = Math.max(1, scrollXStore.visibleSize);
      reactData.minViewDate = minDate;
      reactData.maxViewDate = maxDate;
      internalData.startMaps = sdMaps;
      internalData.endMaps = edMaps;
      handleParseColumn();
      handleCriticalPath(allList, linkList);
    };

    /**
     * 正向：后置 ES 的下连接线
     */
    function forwardCriticalPathLowerBound(
      linkType: AsGanttDependencyType,
      predES: number,
      predEF: number,
      duration: number,
    ): number {
      switch (linkType) {
        case FinishToFinish: {
          return predEF - duration;
        }
        case FinishToStart: {
          return predEF;
        }
        case StartToFinish: {
          return predES - duration;
        }
        case StartToStart: {
          return predES;
        }
        default: {
          return 0;
        }
      }
    }

    /**
     * 反向：前置 LF 的上连接线
     */
    function backwardCriticalPathUpperBound(
      linkType: AsGanttDependencyType,
      succLS: number,
      succLF: number,
      duration: number,
    ): number {
      switch (linkType) {
        case FinishToFinish: {
          return succLF;
        }
        case FinishToStart: {
          return succLS;
        }
        case StartToFinish: {
          return succLF + duration;
        }
        case StartToStart: {
          return succLS + duration;
        }
        default: {
          return -1;
        }
      }
    }

    /**
     * 关键边：两端都关键时，约束是否连接
     */
    function isCriticalPathLinkTight(
      linkType: AsGanttDependencyType,
      fromES: number,
      fromEF: number,
      toES: number,
      toEF: number,
      tolerance: number,
    ) {
      switch (linkType) {
        case FinishToFinish: {
          return Math.abs(fromEF - toEF) < tolerance;
        }
        case FinishToStart: {
          return Math.abs(fromEF - toES) < tolerance;
        }
        case StartToFinish: {
          return Math.abs(fromES - toEF) < tolerance;
        }
        case StartToStart: {
          return Math.abs(fromES - toES) < tolerance;
        }
        default: {
          return false;
        }
      }
    }

    function handleCriticalPath(data: any[], links: AsGanttPropTypes.Links) {
      const taskBarOpts = computeTaskBarOpts.value;
      const $asTable = internalData.asTable;

      const criticalRowList: any[] = [];
      const criticalRowMaps = new Map<string, any>();
      const criticalLinkKeyMaps = new Map<string, AsGanttPropTypes.Link>();

      ganttInternalData.criticalRowList = criticalRowList;
      ganttInternalData.criticalRowMaps = criticalRowMaps;
      ganttInternalData.criticalLinkKeyMaps = criticalLinkKeyMaps;
      if (
        !taskBarOpts.showCriticalPath ||
        links.length === 0 ||
        data.length === 0 ||
        !$asTable
      ) {
        if (
          ganttReactData.criticalRowIds.length > 0 ||
          ganttReactData.criticalLinks.length > 0
        ) {
          ganttReactData.criticalPathFlag++;
        }
        ganttReactData.criticalLinks = [];
        ganttReactData.criticalRowIds = [];
        return;
      }
      const { chartMaps } = internalData;
      const tolerance = 1e-6;

      const nodeMap = new Map<string, CpmItem>();
      for (const row of data) {
        const rowid = $asTable.getRowid(row);
        const chartRest = chartMaps[rowid];
        nodeMap.set(rowid, {
          row,
          rowid,
          duration: chartRest ? chartRest.oWidthSize : 0,
          incoming: [],
          outgoing: [],
          indeg: 0,
          ES: 0,
          EF: 0,
          LS: 0,
          LF: 0,
        });
      }

      // 边界
      const linkList: CpmLink[] = [];
      for (const link of links) {
        const fromKey = `${link.from}`;
        const toKey = `${link.to}`;
        if (!nodeMap.has(fromKey) || !nodeMap.has(toKey) || fromKey === toKey) {
          continue;
        }
        const lkItemitem: CpmLink = {
          from: link.from,
          to: link.to,
          type: toNumber(link.type) || 0,
          raw: link,
        };
        linkList.push(lkItemitem);
        const toObjItem = nodeMap.get(`${link.to}`);
        const fromObjItem = nodeMap.get(`${link.from}`);
        if (fromObjItem) {
          fromObjItem.outgoing.push(lkItemitem);
        }
        if (toObjItem) {
          toObjItem.incoming.push(lkItemitem);
          toObjItem.indeg++;
        }
      }

      // 拓扑排序 + 环检测
      const queueList: CpmItem[] = [];
      nodeMap.forEach((nodeitem) => {
        if (nodeitem.indeg === 0) {
          queueList.push(nodeitem);
        }
      });

      const orderList: CpmItem[] = [];
      for (let head = 0; head < queueList.length; head++) {
        const node = queueList[head]!;
        orderList.push(node);
        for (const lkItemitem of node.outgoing) {
          const toObjItem = nodeMap.get(`${lkItemitem.to}`);
          if (toObjItem) {
            const nextDeg = toObjItem.indeg - 1;
            toObjItem.indeg = nextDeg;
            if (nextDeg === 0) {
              queueList.push(nodeMap.get(`${lkItemitem.to}`)!);
            }
          }
        }
      }

      if (orderList.length !== nodeMap.size) {
        // 异常数据，依赖图中存在环
        if (
          ganttReactData.criticalRowIds.length > 0 ||
          ganttReactData.criticalLinks.length > 0
        ) {
          ganttReactData.criticalPathFlag++;
        }
        ganttReactData.criticalLinks = [];
        ganttReactData.criticalRowIds = [];
        return;
      }

      // 正向：ES / EF
      let criticalDuration = 0;
      for (const node of orderList) {
        let earliestStart = 0;
        for (const lkItem of node.incoming) {
          const fromObjItem = nodeMap.get(`${lkItem.from}`);
          if (fromObjItem) {
            const need = forwardCriticalPathLowerBound(
              lkItem.type,
              fromObjItem.ES,
              fromObjItem.EF,
              node.duration,
            );
            if (need > earliestStart) {
              earliestStart = need;
            }
          }
        }
        node.ES = earliestStart;
        node.EF = earliestStart + node.duration;
        if (node.EF > criticalDuration) {
          criticalDuration = node.EF;
        }
      }

      // 反向：LS / LF
      for (let i = orderList.length - 1; i >= 0; i--) {
        const node = orderList[i]!;
        let latestFinish = criticalDuration;
        for (const lkItem of node.outgoing) {
          const toObjItem = nodeMap.get(`${lkItem.to}`);
          if (toObjItem) {
            const need = backwardCriticalPathUpperBound(
              lkItem.type,
              toObjItem.LS,
              toObjItem.LF,
              node.duration,
            );
            if (need < latestFinish) {
              latestFinish = need;
            }
          }
        }
        node.LF = latestFinish;
        node.LS = latestFinish - node.duration;
      }

      // 关键任务
      const criticalSet = new Set<string>();
      const criticalRowIds: string[] = [];
      for (const nodeItem of orderList) {
        if (Math.abs(nodeItem.LS - nodeItem.ES) >= tolerance) {
          continue;
        }

        criticalSet.add(nodeItem.rowid);
        criticalRowIds.push(nodeItem.rowid);
        criticalRowList.push(nodeItem.row);
        criticalRowMaps.set(nodeItem.rowid, nodeItem.row);
      }

      // 关键连接线
      const criticalLinks: AsGanttPropTypes.Links = [];
      for (const lkItem of linkList) {
        const toObjItem = nodeMap.get(`${lkItem.to}`);
        const fromObjItem = nodeMap.get(`${lkItem.from}`);
        if (!toObjItem || !fromObjItem) {
          continue;
        }
        // 两端必须都是关键任务
        if (
          !criticalSet.has(fromObjItem.rowid) ||
          !criticalSet.has(toObjItem.rowid)
        ) {
          continue;
        }
        // 约束必须是连接的
        if (
          isCriticalPathLinkTight(
            lkItem.type,
            fromObjItem.ES,
            fromObjItem.EF,
            toObjItem.ES,
            toObjItem.EF,
            tolerance,
          )
        ) {
          criticalLinks.push(lkItem.raw);
          criticalLinkKeyMaps.set(
            getTaskLinkKey(lkItem.from, lkItem.to, lkItem.type),
            lkItem.raw,
          );
        }
      }

      ganttReactData.criticalLinks = criticalLinks;
      ganttReactData.criticalRowIds = criticalRowIds;
      ganttReactData.criticalPathFlag++;
    }

    const calcScrollbar = () => {
      const { scrollXWidth, scrollYHeight } = reactData;
      const { elemStore } = internalData;
      const scrollbarOpts = computeScrollbarOpts.value;
      const bodyWrapperElem = getRefElem(elemStore['main-body-wrapper']);
      const xHandleEl = refScrollXHandleElem.value;
      const yHandleEl = refScrollYHandleElem.value;
      let overflowY = false;
      let overflowX = false;
      if (bodyWrapperElem) {
        overflowY = scrollYHeight > bodyWrapperElem.clientHeight;
        if (yHandleEl) {
          const scrollbarWidth =
            scrollbarOpts.width ||
            yHandleEl.offsetWidth - yHandleEl.clientWidth ||
            14;
          reactData.scrollbarWidth = scrollbarWidth;
          ganttReactData.scrollbarWidth = scrollbarWidth;
        }
        reactData.overflowY = overflowY;
        ganttReactData.overflowY = overflowY;

        overflowX = scrollXWidth > bodyWrapperElem.clientWidth;
        if (xHandleEl) {
          const scrollbarHeight =
            scrollbarOpts.height ||
            xHandleEl.offsetHeight - xHandleEl.clientHeight ||
            14;
          reactData.scrollbarHeight = scrollbarHeight;
          ganttReactData.scrollbarHeight = scrollbarHeight;
        }

        reactData.overflowX = overflowX;
        ganttReactData.overflowX = overflowX;
      }
    };

    const handleSubTaskMinMaxSize = (
      $asTable: AsTableConstructor,
      list: any[],
    ) => {
      const { chartMaps } = internalData;
      const { computeTreeOpts } = $asTable.getComputeMaps();
      const treeOpts = computeTreeOpts.value;
      const childrenField = treeOpts.childrenField;

      const typeField = computeTypeField.value;

      let minChildLeftSize = 0;
      let maxChildLeftSize = 0;
      eachTree(
        list,
        (childRow) => {
          const childRowid = $asTable.getRowid(childRow);
          const renderTaskType = get(childRow, typeField);
          if (hasSubviewTask(renderTaskType)) {
            return;
          }
          const childChartRest = childRowid ? chartMaps[childRowid] : null;
          if (childChartRest) {
            maxChildLeftSize = Math.max(
              maxChildLeftSize,
              childChartRest.oLeftSize + childChartRest.oWidthSize,
            );
            minChildLeftSize = minChildLeftSize
              ? Math.min(minChildLeftSize, childChartRest.oLeftSize)
              : childChartRest.oLeftSize;
          }
        },
        { children: childrenField },
      );
      return {
        minSize: minChildLeftSize,
        maxSize: maxChildLeftSize,
      };
    };

    const updateTaskChartStyle = () => {
      const { dragBarRow } = ganttInternalData;
      const { viewCellWidth } = reactData;
      const { elemStore, chartMaps } = internalData;
      const $asTable = internalData.asTable;
      const chartWrapper = getRefElem(elemStore['main-chart-task-wrapper']);
      if (chartWrapper && $asTable) {
        const { computeTreeOpts } = $asTable.getComputeMaps();
        const treeOpts = computeTreeOpts.value;
        const childrenField = treeOpts.childrenField;
        arrayEach(chartWrapper.children, (rowEl) => {
          const barEl = rowEl.children[0] as HTMLDivElement;
          if (!barEl) {
            return;
          }
          const rowid = rowEl.getAttribute('rowid');
          if (dragBarRow && $asTable.getRowid(dragBarRow) === rowid) {
            return;
          }
          const chartRest = rowid ? chartMaps[rowid] : null;
          const row = chartRest ? chartRest.row : null;
          // 子任务视图
          if (hasClass(barEl, 'is--subview')) {
            const childWrapperEl = barEl.firstElementChild as HTMLDivElement;
            if (childWrapperEl) {
              // 行内展示
              if (hasClass(childWrapperEl, 'is--inline')) {
                arrayEach(childWrapperEl.children, (childRowEl) => {
                  const childBarEl = childRowEl.children[0] as HTMLDivElement;
                  const childRowid = childBarEl.getAttribute('rowid') || '';
                  const childChartRest = childRowid
                    ? chartMaps[childRowid]
                    : null;
                  if (childChartRest) {
                    const childRow = childChartRest.row;
                    // 如果是子视图
                    if (hasClass(childBarEl, 'is--subview')) {
                      const subChildren: any[] = childRow[childrenField];
                      const {
                        minSize: minChildLeftSize,
                        maxSize: maxChildLeftSize,
                      } = handleSubTaskMinMaxSize($asTable, subChildren);
                      childBarEl.style.left = `${viewCellWidth * minChildLeftSize}px`;
                      childBarEl.style.width = `${viewCellWidth * (maxChildLeftSize - minChildLeftSize)}px`;
                    } else {
                      childBarEl.style.left = `${getTaskBarLeft(childChartRest, viewCellWidth)}px`;
                      if (!hasClass(childBarEl, 'is--milestone')) {
                        // 里程碑不需要宽度
                        childBarEl.style.width = `${getTaskBarWidth(childChartRest, viewCellWidth)}px`;
                      }
                    }
                  }
                });
              } else {
                // 如果展开子任务
                const childRowEl = childWrapperEl.children[0] as HTMLDivElement;
                const childBarEl = childRowEl
                  ? (childRowEl.children[0] as HTMLDivElement)
                  : null;
                if (childBarEl) {
                  const rowChildren: any[] = row ? row[childrenField] : [];
                  const {
                    minSize: minChildLeftSize,
                    maxSize: maxChildLeftSize,
                  } = handleSubTaskMinMaxSize($asTable, rowChildren);
                  childBarEl.style.left = `${viewCellWidth * minChildLeftSize}px`;
                  childBarEl.style.width = `${viewCellWidth * (maxChildLeftSize - minChildLeftSize)}px`;
                }
              }
            }
          } else {
            barEl.style.left = `${getTaskBarLeft(chartRest, viewCellWidth)}px`;
            // 里程碑不需要宽度
            if (!hasClass(barEl, 'is--milestone')) {
              barEl.style.width = `${getTaskBarWidth(chartRest, viewCellWidth)}px`;
            }
          }
        });
      }
      return nextTick();
    };

    const updateStyle = () => {
      const { showLeftView } = ganttReactData;
      const { scrollbarWidth, scrollbarHeight, headerGroups, tableColumn } =
        reactData;
      const { elemStore, visibleColumn } = internalData;
      const $asTable = internalData.asTable;

      const el = refElem.value;
      if (!el) {
        return;
      }
      if (!$asGantt) {
        return;
      }

      const scrollYVisible = computeScrollYVisible.value;
      const scrollbarXToTop = computeScrollbarXToTop.value;
      const scrollbarYToLeft = computeScrollbarYToLeft.value;

      const xLeftCornerEl = refScrollXLeftCornerElem.value;
      const xRightCornerEl = refScrollXRightCornerElem.value;
      const scrollXVirtualEl = refScrollXVirtualElem.value;

      let osbWidth = scrollbarWidth;
      const osbHeight = scrollbarHeight;

      let tbHeight = 0;
      let tHeaderHeight = 0;
      let tFooterHeight = 0;
      if ($asTable) {
        const tableInternalData = $asTable.internalData;
        tbHeight = tableInternalData.tBodyHeight;
        tHeaderHeight = tableInternalData.tHeaderHeight;
        tFooterHeight = tableInternalData.tFooterHeight;
      }

      let yScrollbarVisible = 'visible';
      const hideYScroll =
        scrollYVisible === false || scrollYVisible === 'hidden';
      if (hideYScroll || (scrollbarYToLeft && showLeftView)) {
        osbWidth = 0;
        yScrollbarVisible = 'hidden';
      }

      const headerScrollElem = getRefElem(elemStore['main-header-scroll']);
      if (headerScrollElem) {
        headerScrollElem.style.height = `${tHeaderHeight}px`;
        headerScrollElem.style.setProperty(
          `--${props.prefixCls}-view-cell-height`,
          `${tHeaderHeight / headerGroups.length}px`,
        );
      }
      const bodyScrollElem = getRefElem(elemStore['main-body-scroll']);
      if (bodyScrollElem) {
        bodyScrollElem.style.height = `${tbHeight}px`;
      }
      const footerScrollElem = getRefElem(elemStore['main-footer-scroll']);
      if (footerScrollElem) {
        footerScrollElem.style.height = `${tFooterHeight}px`;
      }

      if (scrollXVirtualEl) {
        scrollXVirtualEl.style.height = `${osbHeight}px`;
        scrollXVirtualEl.style.visibility = 'visible';
      }
      const xWrapperEl = refScrollXWrapperElem.value;
      if (xWrapperEl) {
        xWrapperEl.style.left = scrollbarXToTop ? `${osbWidth}px` : '';
        xWrapperEl.style.width = `${el.clientWidth - osbWidth}px`;
      }
      if (xLeftCornerEl) {
        xLeftCornerEl.style.width = scrollbarXToTop ? `${osbWidth}px` : '';
        xLeftCornerEl.style.display =
          scrollbarXToTop && osbHeight ? 'block' : '';
      }
      if (xRightCornerEl) {
        xRightCornerEl.style.width = scrollbarXToTop ? '' : `${osbWidth}px`;
        xRightCornerEl.style.display = scrollbarXToTop
          ? ''
          : osbHeight
            ? 'block'
            : '';
      }

      const scrollYVirtualEl = refScrollYVirtualElem.value;
      if (scrollYVirtualEl) {
        scrollYVirtualEl.style.width = `${osbWidth}px`;
        scrollYVirtualEl.style.height = `${tbHeight + tHeaderHeight + tFooterHeight}px`;
        scrollYVirtualEl.style.visibility = yScrollbarVisible;
      }
      const yTopCornerEl = refScrollYTopCornerElem.value;
      if (yTopCornerEl) {
        yTopCornerEl.style.height = `${tHeaderHeight}px`;
        yTopCornerEl.style.display = tHeaderHeight ? 'block' : '';
      }
      const yWrapperEl = refScrollYWrapperElem.value;
      if (yWrapperEl) {
        yWrapperEl.style.height = `${tbHeight}px`;
        yWrapperEl.style.top = `${tHeaderHeight}px`;
      }
      const yBottomCornerEl = refScrollYBottomCornerElem.value;
      if (yBottomCornerEl) {
        yBottomCornerEl.style.height = `${tFooterHeight}px`;
        yBottomCornerEl.style.top = `${tHeaderHeight + tbHeight}px`;
        yBottomCornerEl.style.display = tFooterHeight ? 'block' : '';
      }

      const colInfoElem = refColInfoElem.value;
      let viewCellWidth = colInfoElem ? colInfoElem.clientWidth || 40 : 40;
      let viewTableWidth = viewCellWidth;
      if (visibleColumn.length > 0) {
        viewTableWidth = Math.max(0, viewCellWidth * visibleColumn.length);
        if (bodyScrollElem) {
          const viewWidth = bodyScrollElem.clientWidth;
          const remainWidth = viewWidth - viewTableWidth;
          if (remainWidth > 0) {
            viewCellWidth += Math.max(0, remainWidth / visibleColumn.length);
            viewTableWidth = viewWidth;
          }
        }
      }
      reactData.viewCellWidth = viewCellWidth;
      const headerTableElem = getRefElem(elemStore['main-header-table']);
      const bodyTableElem = getRefElem(elemStore['main-body-table']);
      const vmTableWidth = viewCellWidth * tableColumn.length;
      if (headerTableElem) {
        headerTableElem.style.width = `${viewTableWidth}px`;
      }
      if (bodyTableElem) {
        bodyTableElem.style.width = `${vmTableWidth}px`;
      }

      reactData.scrollXWidth = viewTableWidth;

      return Promise.all([
        updateTaskChartStyle(),
        $asGantt.handleUpTaskLinkStyle
          ? $asGantt.handleUpTaskLinkStyle($asGanttView)
          : null,
      ]);
    };

    const handleRecalculateStyle = () => {
      const el = refElem.value;
      internalData.rceRunTime = Date.now();
      if (!el || !el.clientWidth) {
        return nextTick();
      }
      if (!$asGantt) {
        return nextTick();
      }
      calcScrollbar();
      updateStyle();
      return computeScrollLoad();
    };

    const handleLazyRecalculate = () => {
      return new Promise<void>((resolve) => {
        const { rceTimeout, rceRunTime } = internalData;
        const $asTable = internalData.asTable;
        let refreshDelay = 30;
        if ($asTable) {
          const { computeResizeOpts } = $asTable.getComputeMaps();
          const resizeOpts = computeResizeOpts.value;
          refreshDelay = resizeOpts.refreshDelay || refreshDelay;
        }
        updateScrollbar();
        if (rceTimeout) {
          clearTimeout(rceTimeout);
          if (rceRunTime && rceRunTime + (refreshDelay - 5) < Date.now()) {
            resolve(handleRecalculateStyle());
          } else {
            nextTick(() => {
              resolve();
            });
          }
        } else {
          resolve(handleRecalculateStyle());
        }
        internalData.rceTimeout = setTimeout(() => {
          internalData.rceTimeout = undefined;
          handleRecalculateStyle();
        }, refreshDelay);
      });
    };

    const computeScrollLoad = () => {
      return nextTick().then(() => {
        const { scrollXLoad } = reactData;
        const { scrollXStore } = internalData;
        // 计算 X 逻辑
        if (scrollXLoad) {
          const { toVisibleIndex: toXVisibleIndex, visibleSize: visibleXSize } =
            handleVirtualXVisible();
          const offsetXSize = 2;
          scrollXStore.preloadSize = 1;
          scrollXStore.offsetSize = offsetXSize;
          scrollXStore.visibleSize = visibleXSize;
          scrollXStore.endIndex = Math.max(
            scrollXStore.startIndex + scrollXStore.visibleSize + offsetXSize,
            scrollXStore.endIndex,
          );
          scrollXStore.visibleStartIndex = Math.max(
            scrollXStore.startIndex,
            toXVisibleIndex,
          );
          scrollXStore.visibleEndIndex = Math.min(
            scrollXStore.endIndex,
            toXVisibleIndex + visibleXSize,
          );
          updateScrollXData().then(() => {
            loadScrollXData();
          });
        } else {
          updateScrollXSpace();
        }
      });
    };

    const handleVirtualXVisible = () => {
      const { viewCellWidth } = reactData;
      const { elemStore } = internalData;
      const bodyScrollElem = getRefElem(elemStore['main-body-scroll']);
      if (bodyScrollElem) {
        const clientWidth = bodyScrollElem.clientWidth;
        const scrollLeft = bodyScrollElem.scrollLeft;
        const toVisibleIndex = Math.floor(scrollLeft / viewCellWidth) - 1;
        const visibleSize = Math.ceil(clientWidth / viewCellWidth) + 1;
        return {
          toVisibleIndex: Math.max(0, toVisibleIndex),
          visibleSize: Math.max(1, visibleSize),
        };
      }
      return { toVisibleIndex: 0, visibleSize: 6 };
    };

    const loadScrollXData = () => {
      const { isScrollXBig } = reactData;
      const { scrollXStore } = internalData;
      const { preloadSize, startIndex, endIndex, offsetSize } = scrollXStore;
      const { toVisibleIndex, visibleSize } = handleVirtualXVisible();
      const offsetItem = {
        startIndex: Math.max(
          0,
          isScrollXBig
            ? toVisibleIndex - 1
            : toVisibleIndex - 1 - offsetSize - preloadSize,
        ),
        endIndex: isScrollXBig
          ? toVisibleIndex + visibleSize
          : toVisibleIndex + visibleSize + offsetSize + preloadSize,
      };
      scrollXStore.visibleStartIndex = toVisibleIndex - 1;
      scrollXStore.visibleEndIndex = toVisibleIndex + visibleSize + 1;
      const { startIndex: offsetStartIndex, endIndex: offsetEndIndex } =
        offsetItem;
      if (
        (toVisibleIndex <= startIndex ||
          toVisibleIndex >= endIndex - visibleSize - 1) &&
        (startIndex !== offsetStartIndex || endIndex !== offsetEndIndex)
      ) {
        scrollXStore.startIndex = offsetStartIndex;
        scrollXStore.endIndex = offsetEndIndex;
        updateScrollXData();
      }
    };

    const updateScrollXData = () => {
      handleTableColumn();
      updateScrollXSpace();
      return nextTick();
    };

    const updateScrollXStatus = () => {
      const scrollXLoad = true;
      reactData.scrollXLoad = scrollXLoad;
      return scrollXLoad;
    };

    const handleTableColumn = () => {
      const { scrollXLoad } = reactData;
      const { visibleColumn, scrollXStore } = internalData;
      const tableColumn = scrollXLoad
        ? visibleColumn.slice(scrollXStore.startIndex, scrollXStore.endIndex)
        : visibleColumn.slice(0);
      reactData.tableColumn = tableColumn;
    };

    const updateScrollXSpace = () => {
      const { scrollXLoad, scrollXWidth, viewCellWidth } = reactData;
      const { elemStore, scrollXStore } = internalData;
      const bodyTableElem = getRefElem(elemStore['main-body-table']);
      // const headerTableElem = getRefElem(elemStore['main-header-table'])
      // const footerTableElem = getRefElem(elemStore['main-footer-table'])

      const { startIndex } = scrollXStore;
      const xSpaceLeft = scrollXLoad
        ? Math.max(0, startIndex * viewCellWidth)
        : 0;

      // if (headerTableElem) {
      //   headerTableElem.style.transform = `translate(${xSpaceLeft}px, 0px)`
      // }
      if (bodyTableElem) {
        bodyTableElem.style.transform = `translate(${xSpaceLeft}px, ${reactData.scrollYTop || 0}px)`;
      }
      // if (footerTableElem) {
      //   footerTableElem.style.transform = `translate(${xSpaceLeft}px, 0px)`
      // }

      const ySpaceWidth = scrollXWidth;

      const layoutList = ['header', 'body', 'footer'];
      layoutList.forEach((layout) => {
        const xSpaceElem = getRefElem(elemStore[`main-${layout}-xSpace`]);
        if (xSpaceElem) {
          xSpaceElem.style.width = scrollXLoad ? `${ySpaceWidth}px` : '';
        }
      });

      const scrollXSpaceEl = refScrollXSpaceElem.value;
      if (scrollXSpaceEl) {
        scrollXSpaceEl.style.width = `${ySpaceWidth}px`;
      }

      const beforeWrapper = getRefElem(elemStore['main-chart-before-wrapper']);
      const beforeSvgElem = beforeWrapper
        ? (beforeWrapper.firstElementChild as HTMLDivElement)
        : null;
      if (beforeSvgElem) {
        beforeSvgElem.style.width = `${ySpaceWidth}px`;
      }
      const afterWrapper = getRefElem(elemStore['main-chart-after-wrapper']);
      const afterSvgElem = afterWrapper
        ? (afterWrapper.firstElementChild as HTMLDivElement)
        : null;
      if (afterSvgElem) {
        afterSvgElem.style.width = `${ySpaceWidth}px`;
      }

      reactData.scrollXLeft = xSpaceLeft;
      reactData.scrollXWidth = ySpaceWidth;

      calcScrollbar();
      return nextTick();
    };

    const triggerScrollXEvent = () => {
      loadScrollXData();
    };

    const updateScrollYSpace = () => {
      const { scrollYLoad, overflowY } = reactData;
      const { elemStore } = internalData;
      const $asTable = internalData.asTable;
      const bodyScrollElem = getRefElem(elemStore['main-body-scroll']);
      const bodyTableElem = getRefElem(elemStore['main-body-table']);

      let ySpaceTop = 0;
      let scrollYHeight = 0;
      let isScrollYBig = false;
      if ($asTable) {
        const tableReactData = $asTable.reactData;
        ySpaceTop = tableReactData.scrollYTop;
        scrollYHeight = tableReactData.scrollYHeight;
        isScrollYBig = tableReactData.isScrollYBig;
      }

      let ySpaceHeight = scrollYHeight;
      let scrollYTop = ySpaceTop;

      const clientHeight = bodyScrollElem ? bodyScrollElem.clientHeight : 0;
      if (isScrollYBig) {
        // 触底
        scrollYTop =
          bodyScrollElem &&
          bodyTableElem &&
          bodyScrollElem.scrollTop + clientHeight >= maxYHeight
            ? maxYHeight - bodyTableElem.clientHeight
            : (maxYHeight - clientHeight) *
              (ySpaceTop / (scrollYHeight - clientHeight));
        ySpaceHeight = maxYHeight;
      }
      if (!(scrollYLoad && overflowY)) {
        scrollYTop = 0;
      }

      const bodyChartWrapperElem = getRefElem(
        elemStore['main-chart-task-wrapper'],
      );
      if (bodyTableElem) {
        bodyTableElem.style.transform = `translate(${reactData.scrollXLeft || 0}px, ${scrollYTop}px)`;
      }
      if (bodyChartWrapperElem) {
        bodyChartWrapperElem.style.transform = `translateY(${scrollYTop}px)`;
      }

      const bodyYSpaceElem = getRefElem(elemStore['main-body-ySpace']);
      if (bodyYSpaceElem) {
        bodyYSpaceElem.style.height = ySpaceHeight ? `${ySpaceHeight}px` : '';
      }

      const scrollYSpaceEl = refScrollYSpaceElem.value;
      if (scrollYSpaceEl) {
        scrollYSpaceEl.style.height = ySpaceHeight ? `${ySpaceHeight}px` : '';
      }

      const beforeWrapper = getRefElem(elemStore['main-chart-before-wrapper']);
      const beforeSvgElem = beforeWrapper
        ? (beforeWrapper.firstElementChild as HTMLDivElement)
        : null;
      if (beforeSvgElem) {
        beforeSvgElem.style.height = ySpaceHeight ? `${ySpaceHeight}px` : '';
      }
      const afterWrapper = getRefElem(elemStore['main-chart-after-wrapper']);
      const afterSvgElem = afterWrapper
        ? (afterWrapper.firstElementChild as HTMLDivElement)
        : null;
      if (afterSvgElem) {
        afterSvgElem.style.height = ySpaceHeight ? `${ySpaceHeight}px` : '';
      }

      const nowLineElem = getRefElem(elemStore['main-chart-now-line']);
      if (nowLineElem) {
        nowLineElem.style.height = ySpaceHeight ? `${ySpaceHeight}px` : '';
      }

      reactData.scrollYTop = scrollYTop;
      reactData.scrollYHeight = scrollYHeight;
      reactData.isScrollYBig = isScrollYBig;

      calcScrollbar();
      return nextTick().then(() => {
        updateStyle();
      });
    };

    const checkLastSyncScroll = (_isRollX: boolean, _isRollY: boolean) => {
      const { lcsTimeout } = internalData;
      reactData.lazScrollLoading = true;
      if (lcsTimeout) {
        clearTimeout(lcsTimeout);
      }
      internalData.lcsTimeout = setTimeout(() => {
        const $asTable = internalData.asTable;
        internalData.lcsRunTime = Date.now();
        internalData.lcsTimeout = undefined;
        internalData.intoRunScroll = false;
        internalData.inVirtualScroll = false;
        internalData.inWheelScroll = false;
        internalData.inHeaderScroll = false;
        internalData.inBodyScroll = false;
        internalData.inFooterScroll = false;
        reactData.lazScrollLoading = false;
        if ($asTable) {
          const tableInternalData = $asTable.internalData;
          tableInternalData.isSyncGanttScrollTop = false;
        }
      }, 200);
    };

    const handleScrollData = (
      isRollY: boolean,
      isRollX: boolean,
      scrollTop: number,
      scrollLeft: number,
    ) => {
      if (isRollX) {
        internalData.lastScrollLeft = scrollLeft;
      }
      if (isRollY) {
        internalData.lastScrollTop = scrollTop;
      }
      reactData.lastScrollTime = Date.now();
      checkLastSyncScroll(isRollX, isRollY);
    };

    const handleScrollEvent = (
      evnt: Event,
      isRollY: boolean,
      isRollX: boolean,
      scrollTop: number,
      scrollLeft: number,
    ) => {
      const $asTable = internalData.asTable;

      const { elemStore, lastScrollLeft, lastScrollTop } = internalData;
      const bodyScrollElem = getRefElem(elemStore['main-body-scroll']);
      if (!bodyScrollElem) {
        return;
      }
      if (!$asTable) {
        return;
      }
      const { computeScrollXThreshold, computeScrollYThreshold } =
        $asTable.getComputeMaps();
      const bodyHeight = bodyScrollElem.clientHeight;
      const bodyWidth = bodyScrollElem.clientWidth;
      const scrollHeight = bodyScrollElem.scrollHeight;
      const scrollWidth = bodyScrollElem.scrollWidth;
      let isTop = false;
      let isBottom = false;
      let isLeft = false;
      let isRight = false;
      let direction = '';
      let isTopBoundary = false;
      let isBottomBoundary = false;
      let isLeftBoundary = false;
      let isRightBoundary = false;
      if (isRollX) {
        const xThreshold = computeScrollXThreshold.value;
        isLeft = scrollLeft <= 0;
        if (!isLeft) {
          isRight = scrollLeft + bodyWidth >= scrollWidth - 1;
        }
        if (scrollLeft > lastScrollLeft) {
          direction = 'right';
          if (scrollLeft + bodyWidth >= scrollWidth - xThreshold) {
            isRightBoundary = true;
          }
        } else {
          direction = 'left';
          if (scrollLeft <= xThreshold) {
            isLeftBoundary = true;
          }
        }
      }
      if (isRollY) {
        const yThreshold = computeScrollYThreshold.value;
        isTop = scrollTop <= 0;
        if (!isTop) {
          isBottom = scrollTop + bodyHeight >= scrollHeight - 1;
        }
        if (scrollTop > lastScrollTop) {
          direction = 'bottom';
          if (scrollTop + bodyHeight >= scrollHeight - yThreshold) {
            isBottomBoundary = true;
          }
        } else {
          direction = 'top';
          if (scrollTop <= yThreshold) {
            isTopBoundary = true;
          }
        }
      }
      const isVScrollbar = computeGanttIsVScrollbar.value;
      if (isVScrollbar) {
        updateThumbOffset();
      }
      handleScrollData(isRollY, isRollX, scrollTop, scrollLeft);
      const evntParams = {
        source: sourceType,
        scrollTop,
        scrollLeft,
        bodyHeight,
        bodyWidth,
        scrollHeight,
        scrollWidth,
        isX: isRollX,
        isY: isRollY,
        isTop,
        isBottom,
        isLeft,
        isRight,
        direction,
      };
      if (
        isBottomBoundary ||
        isTopBoundary ||
        isRightBoundary ||
        isLeftBoundary
      ) {
        $asGantt.dispatchEvent('scrollBoundary', evntParams, evnt);
      }
      $asGantt.dispatchEvent('scroll', evntParams, evnt);
    };

    const ganttViewMethods: AsGanttViewMethods = {
      getScrollViewElem() {
        const { elemStore } = internalData;
        const viewEl = getRefElem(elemStore['main-body-scroll']);
        return viewEl;
      },
      refreshData() {
        handleUpdateData();
        handleRecalculateStyle();
        return nextTick().then(() => {
          const $asTable = internalData.asTable;
          handleRecalculateStyle();
          if ($asTable) {
            return $asTable.recalculate();
          }
        });
      },
      updateViewData(force?: boolean) {
        const $asTable = internalData.asTable;
        if ($asTable) {
          const tableReactData = $asTable.reactData;
          const { tableData } = tableReactData;
          reactData.tableData = tableData;
          if (force) {
            ganttReactData.currLeftSpacing = 0;
            ganttReactData.currRightSpacing = 0;
            handleUpdateData();
          }
          handleRecalculateStyle();
        }
        return nextTick();
      },
      connectUpdate({ $table }) {
        if ($table) {
          internalData.asTable = $table;
        }
        return nextTick();
      },
    };

    /**
     * 同步表格滚动
     */
    const syncTableScrollTop = (scrollTop: number) => {
      const { isSyncTableScrollTop } = internalData;
      if (isSyncTableScrollTop) {
        return;
      }
      const $asTable = internalData.asTable;
      if ($asTable) {
        const tableInternalData = $asTable.internalData;
        tableInternalData.isSyncGanttScrollTop = true;
        $asTable.handleSyncScrollTop({ scrollTop });
      }
    };

    const ganttViewPrivateMethods: AsGanttViewPrivateMethods = {
      handleUpdateStyle: updateStyle,
      handleLazyRecalculate,
      handleUpdateCurrentRow(row) {
        const $asTable = internalData.asTable;
        const el = refElem.value;
        if ($asTable && el) {
          if (row) {
            const { computeRowOpts } = $asTable.getComputeMaps();
            const rowOpts = computeRowOpts.value;
            if (rowOpts.isCurrent) {
              arrayEach(
                el.querySelectorAll(
                  `.${props.prefixCls}-view--body-row[rowid="${CSS.escape($asTable.getRowid(row))}"]`,
                ),
                (elem) => addClass(elem, 'row--current'),
              );
            }
          } else {
            arrayEach(
              el.querySelectorAll(
                `.${props.prefixCls}-view--body-row.row--current`,
              ),
              (elem) => removeClass(elem, 'row--current'),
            );
          }
        }
      },
      handleUpdateHoverRow(row) {
        const $asTable = internalData.asTable;
        const el = refElem.value;
        if ($asTable && el) {
          if (row) {
            arrayEach(
              el.querySelectorAll(
                `.${props.prefixCls}-view--body-row[rowid="${CSS.escape($asTable.getRowid(row))}"]`,
              ),
              (elem) => addClass(elem, 'row--hover'),
            );
          } else {
            arrayEach(
              el.querySelectorAll(
                `.${props.prefixCls}-view--body-row.row--hover`,
              ),
              (elem) => removeClass(elem, 'row--hover'),
            );
          }
        }
      },
      handleSyncScrollTop(params) {
        const { scrollTop } = params;
        const { elemStore } = internalData;
        const bodyScrollElem = getRefElem(elemStore['main-body-scroll']);
        if (bodyScrollElem) {
          bodyScrollElem.scrollTop = scrollTop;
        }
      },
      triggerHeaderScrollEvent(evnt) {
        const { elemStore, inVirtualScroll, inBodyScroll, inFooterScroll } =
          internalData;
        if (inVirtualScroll) {
          return;
        }
        if (inBodyScroll || inFooterScroll) {
          return;
        }
        const wrapperEl = evnt.currentTarget as HTMLDivElement;
        const bodyScrollElem = getRefElem(elemStore['main-body-scroll']);
        const xHandleEl = refScrollXHandleElem.value;
        if (bodyScrollElem && wrapperEl) {
          const isRollX = true;
          const isRollY = false;
          const currLeftNum = wrapperEl.scrollLeft;
          internalData.inHeaderScroll = true;
          setScrollLeft(xHandleEl, currLeftNum);
          setScrollLeft(bodyScrollElem, currLeftNum);
          handleScrollEvent(
            evnt,
            isRollY,
            isRollX,
            wrapperEl.scrollTop,
            currLeftNum,
          );
        }
      },
      triggerBodyScrollEvent(evnt) {
        const { scrollXLoad } = reactData;
        const {
          elemStore,
          inVirtualScroll,
          inHeaderScroll,
          inFooterScroll,
          lastScrollLeft,
          lastScrollTop,
        } = internalData;
        if (inVirtualScroll) {
          return;
        }
        if (inHeaderScroll || inFooterScroll) {
          return;
        }
        const wrapperEl = evnt.currentTarget as HTMLDivElement;
        const headerScrollElem = getRefElem(elemStore['main-header-scroll']);
        const xHandleEl = refScrollXHandleElem.value;
        const yHandleEl = refScrollYHandleElem.value;
        const scrollLeft = wrapperEl.scrollLeft;
        const scrollTop = wrapperEl.scrollTop;
        const isRollX = scrollLeft !== lastScrollLeft;
        const isRollY = scrollTop !== lastScrollTop;
        internalData.inBodyScroll = true;
        internalData.scrollRenderType = '';
        if (isRollY) {
          setScrollTop(yHandleEl, scrollTop);
          syncTableScrollTop(scrollTop);
        }
        if (isRollX) {
          internalData.inBodyScroll = true;
          setScrollLeft(xHandleEl, scrollLeft);
          setScrollLeft(headerScrollElem, scrollLeft);
          if (scrollXLoad) {
            triggerScrollXEvent();
          }
        }
        handleScrollEvent(
          evnt,
          isRollY,
          isRollX,
          wrapperEl.scrollTop,
          scrollLeft,
        );
      },
      triggerVirtualScrollXEvent(evnt) {
        const { scrollXLoad } = reactData;
        const { elemStore, inHeaderScroll, inBodyScroll } = internalData;
        if (inHeaderScroll || inBodyScroll) {
          return;
        }
        const wrapperEl = evnt.currentTarget as HTMLDivElement;
        const headerScrollElem = getRefElem(elemStore['main-header-scroll']);
        const bodyScrollElem = getRefElem(elemStore['main-body-scroll']);
        if (wrapperEl) {
          const isRollY = false;
          const isRollX = true;
          const currLeftNum = wrapperEl.scrollLeft;
          internalData.inVirtualScroll = true;
          setScrollLeft(headerScrollElem, currLeftNum);
          setScrollLeft(bodyScrollElem, currLeftNum);
          if (scrollXLoad) {
            triggerScrollXEvent();
          }
          handleScrollEvent(
            evnt,
            isRollY,
            isRollX,
            wrapperEl.scrollTop,
            currLeftNum,
          );
        }
      },
      triggerVirtualScrollYEvent(evnt) {
        const { elemStore, inHeaderScroll, inBodyScroll } = internalData;
        if (inHeaderScroll || inBodyScroll) {
          return;
        }
        const wrapperEl = evnt.currentTarget as HTMLDivElement;
        const bodyScrollElem = getRefElem(elemStore['main-body-scroll']);
        if (wrapperEl) {
          const isRollY = true;
          const isRollX = false;
          const currTopNum = wrapperEl.scrollTop;
          internalData.inVirtualScroll = true;
          setScrollTop(bodyScrollElem, currTopNum);
          syncTableScrollTop(currTopNum);
          handleScrollData(isRollY, isRollX, currTopNum, wrapperEl.scrollLeft);
        }
      },
      handleUpdateSXSpace() {
        return updateScrollXSpace();
      },
      handleUpdateSYSpace() {
        return updateScrollYSpace();
      },
      handleUpdateSYStatus(sYLoad) {
        reactData.scrollYLoad = sYLoad;
      },
      /**
       * @private
       */
      updateScrollbar() {
        return updateScrollbar();
      },
    };

    const updateScrollbar = () => {
      const isVScrollbar = computeGanttIsVScrollbar.value;
      if (isVScrollbar) {
        return nextTick().then(() => {
          updateThumbSize();
          updateThumbOffset();
        });
      }
      return Promise.resolve();
    };

    const handleGlobalResizeEvent = () => {
      handleLazyRecalculate();
    };

    const bindScrollbarResize = () => {
      const { elemStore, scrollObserver } = internalData;
      const isVScrollbar = computeGanttIsVScrollbar.value;
      if (isVScrollbar && !scrollObserver) {
        const el = refElem.value;
        const viewInnerXEl = getRefElem(elemStore['main-body-xSpace']);
        const viewInnerYEl = getRefElem(elemStore['main-body-xSpace']);
        const scrollObserver = globalResize.create(() => {
          reScrollFlag.value++;
        });
        if (el) {
          scrollObserver.observe(el);
        }
        if (viewInnerXEl) {
          scrollObserver.observe(viewInnerXEl);
        }
        if (viewInnerYEl) {
          scrollObserver.observe(viewInnerYEl);
        }
        internalData.scrollObserver = scrollObserver;
      }
    };

    Object.assign($asGanttView, ganttViewMethods, ganttViewPrivateMethods);

    const renderScrollX = () => {
      return (
        <div
          class={`${props.prefixCls}-view--scroll-x-virtual`}
          key="vsx"
          ref={refScrollXVirtualElem}
        >
          <div
            class={`${props.prefixCls}-view--scroll-x-left-corner`}
            ref={refScrollXLeftCornerElem}
          ></div>
          <div
            class={`${props.prefixCls}-view--scroll-x-wrapper`}
            ref={refScrollXWrapperElem}
          >
            <div
              class={`${props.prefixCls}-view--scroll-x-handle`}
              onScroll={$asGanttView.triggerVirtualScrollXEvent}
              ref={refScrollXHandleElem}
            >
              <div
                class={`${props.prefixCls}-view--scroll-x-space`}
                ref={refScrollXSpaceElem}
              ></div>
            </div>
            <div
              class={`${props.prefixCls}-view--scroll-x-handle-appearance`}
            ></div>
          </div>
          <div
            class={`${props.prefixCls}-view--scroll-x-right-corner`}
            ref={refScrollXRightCornerElem}
          ></div>
        </div>
      );
    };

    const renderScrollY = () => {
      return (
        <div
          class={`${props.prefixCls}-view--scroll-y-virtual`}
          key="vsy"
          ref={refScrollYVirtualElem}
        >
          <div
            class={`${props.prefixCls}-view--scroll-y-top-corner`}
            ref={refScrollYTopCornerElem}
          ></div>
          <div
            class={`${props.prefixCls}-view--scroll-y-wrapper`}
            ref={refScrollYWrapperElem}
          >
            <div
              class={`${props.prefixCls}-view--scroll-y-handle`}
              onScroll={$asGanttView.triggerVirtualScrollYEvent}
              ref={refScrollYHandleElem}
            >
              <div
                class={`${props.prefixCls}-view--scroll-y-space`}
                ref={refScrollYSpaceElem}
              ></div>
            </div>
            <div
              class={`${props.prefixCls}-view--scroll-y-handle-appearance`}
            ></div>
          </div>
          <div
            class={`${props.prefixCls}-view--scroll-y-bottom-corner`}
            ref={refScrollYBottomCornerElem}
          ></div>
        </div>
      );
    };

    const renderViewport = () => {
      return (
        <div class={`${props.prefixCls}-view--viewport-wrapper`} key="tvw">
          <GanttViewHeaderComponent />
          <GanttViewBodyComponent />
          <GanttViewFooterComponent />
        </div>
      );
    };

    const renderNativeBody = () => {
      const scrollbarYToLeft = computeScrollbarYToLeft.value;
      return (
        <div class={`${props.prefixCls}-view--layout-wrapper`} key="lnb">
          {scrollbarYToLeft
            ? [renderScrollY(), renderViewport()]
            : [renderViewport(), renderScrollY()]}
        </div>
      );
    };

    const renderVirtualBody = () => {
      const { prefixCls } = props;
      const { showLeftView } = ganttReactData;
      const { xThumbWidth, yThumbHeight } = reactData;
      const isVScrollbar = computeGanttIsVScrollbar.value;
      const scrollbarOpts = computeScrollbarOpts.value;
      const scrollXAutoHide = computeScrollXAutoHide.value;
      const scrollYAutoHide = computeScrollYAutoHide.value;
      const scrollXVisible = computeScrollXVisible.value;
      const scrollYVisible = computeScrollYVisible.value;
      const scrollbarXToTop = computeScrollbarXToTop.value;
      const scrollbarYToLeft = computeScrollbarYToLeft.value;
      const scrollbarWrapperClss = computeScrollbarWrapperClss.value;

      return (
        <div
          class={[
            `${prefixCls}--layout-wrapper`,
            `sx-pos--${scrollbarXToTop ? 'top' : 'bottom'}`,
            `sy-pos--${scrollbarYToLeft ? 'left' : 'right'}`,
            {
              'is--virtual-scrollbar': isVScrollbar,
              'ov-padding': isVScrollbar && scrollbarOpts.padding,
              'ov-x--auto-hide': isVScrollbar && scrollXAutoHide,
              'ov-y--auto-hide': isVScrollbar && scrollYAutoHide,
              'overflow-y': yThumbHeight,
              'overflow-x': xThumbWidth,
            },
          ]}
          key="lvb"
        >
          {renderViewport()}
          <div class={scrollbarWrapperClss}>
            {scrollXVisible === false ? (
              createCommentVNode()
            ) : (
              <div
                class={`${prefixCls}-scrollbar--track-x`}
                onClick={clickTrackXEvent}
                ref={refTrackXElem}
              >
                <div
                  class={`${prefixCls}-scrollbar--thumb-x`}
                  onLostpointercapture={cleatPointerThumbEvent}
                  onPointercancel={cleatPointerThumbEvent}
                  onPointerdown={pointerdownThumbXEvent}
                  onPointermove={pointermoveThumbXEvent}
                  onPointerup={cleatPointerThumbEvent}
                  ref={refThumbXElem}
                ></div>
              </div>
            )}
            {(scrollbarYToLeft && showLeftView) || scrollYVisible === false ? (
              createCommentVNode()
            ) : (
              <div
                class={`${prefixCls}-scrollbar--track-y`}
                onClick={clickTrackYEvent}
                ref={refTrackYElem}
              >
                <div
                  class={`${prefixCls}-scrollbar--thumb-y`}
                  onLostpointercapture={cleatPointerThumbEvent}
                  onPointercancel={cleatPointerThumbEvent}
                  onPointerdown={pointerdownThumbYEvent}
                  onPointermove={pointermoveThumbYEvent}
                  onPointerup={cleatPointerThumbEvent}
                  ref={refThumbYElem}
                ></div>
              </div>
            )}
          </div>
        </div>
      );
    };

    const renderVN = () => {
      const { overflowX, overflowY, scrollXLoad, scrollYLoad } = reactData;
      const isVScrollbar = computeGanttIsVScrollbar.value;
      const scrollbarXToTop = computeScrollbarXToTop.value;

      return (
        <div
          class={[
            `${props.prefixCls}-view`,
            {
              'is--scroll-y': overflowY,
              'is--scroll-x': overflowX,
              'is--virtual-x': scrollXLoad,
              'is--virtual-y': scrollYLoad,
            },
          ]}
          ref={refElem}
        >
          <div class={`${props.prefixCls}-view--render-wrapper`}>
            {isVScrollbar
              ? [renderVirtualBody()]
              : scrollbarXToTop
                ? [renderScrollX(), renderNativeBody()]
                : [renderNativeBody(), renderScrollX()]}
          </div>
          <div class={`${props.prefixCls}-view--render-vars`}>
            <div
              class={`${props.prefixCls}-view--column-info`}
              ref={refColInfoElem}
            ></div>
          </div>
        </div>
      );
    };

    const reScrollFlag = ref(0);

    watch(computeGanttIsVScrollbar, () => {
      nextTick(() => {
        bindScrollbarResize();
        nextTick(() => {
          reScrollFlag.value++;
        });
      });
    });

    watch(computeScrollbarXToTop, () => {
      reScrollFlag.value++;
    });
    watch(computeScrollbarYToLeft, () => {
      reScrollFlag.value++;
    });
    watch(computeScrollXVisible, () => {
      reScrollFlag.value++;
    });
    watch(computeScrollYVisible, () => {
      reScrollFlag.value++;
    });
    watch(computeScrollXHeight, () => {
      reScrollFlag.value++;
    });
    watch(computeScrollYWidth, () => {
      reScrollFlag.value++;
    });

    watch(reScrollFlag, () => {
      nextTick(() => {
        updateScrollbar();
        nextTick(() => {
          updateScrollbar();
        });
      });
    });

    onMounted(() => {
      nextTick(() => {
        bindScrollbarResize();
      });
      globalEvents.on($asGanttView, 'resize', handleGlobalResizeEvent);
    });

    onBeforeUnmount(() => {
      const { scrollObserver } = internalData;
      if (scrollObserver) {
        scrollObserver.disconnect();
      }
      assign(reactData, createReactData());
      assign(internalData, createInternalData());
    });

    onUnmounted(() => {
      globalEvents.off($asGanttView, 'keydown');
    });

    $asGanttView.renderVN = renderVN;

    provide('$asGanttView', $asGanttView);

    return $asGanttView;
  },
  render() {
    // eslint-disable-next-line unicorn/no-this-outside-of-class
    return this.renderVN();
  },
});

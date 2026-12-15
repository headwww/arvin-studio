import type { VNode } from 'vue';

import { h, nextTick, ref } from 'vue';

import { FlagFilled } from '@arvin-studio/icons';
import { eachTree, get, isFunction, toDateString, toNumber, toStringDate } from '@arvin-studio/kit';

import { formatText, getRowid, hasEnableConf } from '../../../table/util';
import {
  getRefElem,
  getTaskType,
  hasMilestoneTask,
  hasSubviewTask,
} from '../../util';

type PointSide = 'end' | 'start';

const SOURCE_TYPE = 'gantt';
const VIEW_TYPE = 'chart';
const LINK_GAP = 14;
const STATUS_COLOR_MAP: Record<string, string> = {
  danger: '#ff4d4f',
  error: '#ff4d4f',
  warning: '#faad14',
  success: '#52c41a',
  info: '#1890ff',
  primary: '#1677ff',
};

const getLinkSidesByType = (type: number): [PointSide, PointSide] => {
  switch (type) {
    case 1: {
      return ['start', 'end'];
    }
    case 2: {
      return ['start', 'start'];
    }
    case 3: {
      return ['end', 'end'];
    }
    default: {
      return ['end', 'start'];
    }
  }
};

const getLinkTypeBySides = (from: PointSide, to: PointSide) => {
  if (from === 'end') {
    return to === 'start' ? 0 : 3;
  }
  return to === 'end' ? 1 : 2;
};

const addMonths = (date: Date, amount: number) => {
  const next = new Date(date);
  const day = next.getDate();
  next.setDate(1);
  next.setMonth(next.getMonth() + amount);
  const maxDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(day, maxDay));
  return next;
};

/** 按当前时间刻度的单位，平移日期 */
const shiftDate = (date: Date, unit: string, amount: number) => {
  if (!amount) {
    return new Date(date);
  }
  const next = new Date(date);
  switch (unit) {
    case 'date':
    case 'day': {
      next.setDate(next.getDate() + amount);
      return next;
    }
    case 'hour': {
      next.setHours(next.getHours() + amount);
      return next;
    }
    case 'minute': {
      next.setMinutes(next.getMinutes() + amount);
      return next;
    }
    case 'month': {
      return addMonths(next, amount);
    }
    case 'quarter': {
      return addMonths(next, amount * 3);
    }
    case 'second': {
      next.setSeconds(next.getSeconds() + amount);
      return next;
    }
    case 'week': {
      next.setDate(next.getDate() + amount * 7);
      return next;
    }
    case 'year': {
      next.setFullYear(next.getFullYear() + amount);
      return next;
    }
    default: {
      next.setDate(next.getDate() + amount);
      return next;
    }
  }
};

const getStatusColor = (status?: string) =>
  (status && STATUS_COLOR_MAP[status]) || '#1677ff';

export function createGanttChartExtension($asGantt: any) {
  const { props, context, reactData: ganttReactData, internalData: ganttInternalData } = $asGantt;

  const {
    computeTaskBarOpts,
    computeTaskBarMoveOpts,
    computeTaskBarResizeOpts,
    computeTaskLinkOpts,
    computeScaleUnit,
    computeScaleStep,
    computeDateFormat,
    computeTitleField,
    computeProgressField,
    computeTypeField,
    computeStartField,
    computeEndField,
    computeTaskBarMilestoneOpts,
    computeTaskBarSubviewOpts,
  } = $asGantt.getComputeMaps();

  let cachedView: any = null;

  // 通过 ref 触发 Chart 组件重新计算虚拟节点
  const previewVersion = ref(0);
  const hoverPoint = ref<null | { point: PointSide; rowid: string; }>(null);
  const hoverLinkKey = ref('');
  const dragLinkPreview = ref<null | {
    fromPoint: PointSide;
    fromRowid: string;
    toPoint: null | PointSide;
    toRowid: null | string;
    x: number;
    y: number;
  }>(null);

  let linkCreateCleanup: (() => void) | null = null;

  const bump = () => {
    previewVersion.value++;
  };

  const getView = () => {
    if (cachedView) {
      return cachedView;
    }
    try {
      const refTable = $asGantt.getRefMaps()?.refTable?.value;
      const view = refTable?.internalData?.asGanttView;
      if (view) {
        cachedView = view;
        return view;
      }
    } catch {
      // ignore
    }
    return null;
  };

  const getTable = () => {
    return getView()?.internalData?.asTable || $asGantt.getRefMaps()?.refTable?.value || null;
  };

  const getTaskWrapper = () => {
    const view = getView();
    if (!view) {
      return null;
    }
    const elemStore = view.internalData?.elemStore || {};
    const fromStore = getRefElem(elemStore['main-chart-task-wrapper']);
    if (fromStore) {
      return fromStore;
    }
    return document.querySelector<HTMLElement>(
      `.${$asGantt.prefixCls.value}-view--chart-task-wrapper`,
    );
  };

  const getRowId = (value: any) => {
    if (value !== null && typeof value === 'object') {
      const table = getTable();
      if (table) {
        try {
          return getRowid(table, value);
        } catch {
          // ignore
        }
        if (typeof table.getRowid === 'function') {
          try {
            return String(table.getRowid(value));
          } catch {
            // ignore
          }
        }
      }
      const keyField = $asGantt.props?.rowConfig?.keyField || $asGantt.props?.keyField || 'id';
      const key = get(value, keyField);
      if (key !== null && key !== undefined) {
        return String(key);
      }
    }
    return String(value);
  };

  const getRowById = (rowid: string) => {
    const table = getTable();
    if (!table) {
      return null;
    }
    if (typeof table.getRowById === 'function') {
      try {
        const row = table.getRowById(rowid);
        if (row) {
          return row;
        }
      } catch {
        // ignore
      }
    }
    const rows = table.getFullData?.() || table.getData?.() || table.internalData?.afterFullData || [];
    for (const row of rows) {
      if (getRowId(row) === rowid) {
        return row;
      }
    }
    return null;
  };

  const getCurrentLinks = (): any[] => {
    return Array.isArray(ganttReactData.linkList) ? ganttReactData.linkList : [];
  };

  const normalizeLink = (raw: any, opts: any) => {
    const from = getRowId(raw?.from);
    const to = getRowId(raw?.to);
    const type = Number(raw?.type ?? 0) || 0;
    const lineColor = raw?.lineColor ?? opts?.lineColor;
    const lineStatus = raw?.lineStatus ?? opts?.lineStatus;
    const lineType = raw?.lineType ?? opts?.lineType;
    const lineWidth = raw?.lineWidth ?? opts?.lineWidth;
    const showArrow = raw?.showArrow ?? opts?.showArrow;
    return {
      ...raw,
      from,
      to,
      type,
      key: `${from}_${to}_${type}`,
      leColor: lineColor ?? undefined,
      leColorKey: lineColor ? String(lineColor) : '',
      leStatus: lineStatus ?? undefined,
      leType: lineType ?? undefined,
      leWidth: lineWidth ?? undefined,
      swArrow: showArrow,
    };
  };

  const normalizeLinks = (links: any[]) => {
    const opts = computeTaskLinkOpts.value;
    const list: any[] = [];
    const seen = new Set<string>();
    (Array.isArray(links) ? links : []).forEach((raw) => {
      if (!raw) {
        return;
      }
      const link = normalizeLink(raw, opts);
      if (!link.key || seen.has(link.key)) {
        return;
      }
      seen.add(link.key);
      list.push(link);
    });
    return list;
  };

  const rebuildLinkMaps = (list: any[]) => {
    const fromMaps: Record<string, any[]> = {};
    const toMaps: Record<string, any[]> = {};
    const uniqueMaps: Record<string, any> = {};
    list.forEach((link) => {
      if (!link || !link.key) {
        return;
      }
      const fromList = (fromMaps[link.from] ||= []);
      fromList.push(link);
      const toList = (toMaps[link.to] ||= []);
      toList.push(link);
      uniqueMaps[link.key] = link;
    });
    ganttInternalData.linkFromConfMaps = fromMaps;
    ganttInternalData.linkToConfMaps = toMaps;
    ganttInternalData.linkUniqueMaps = uniqueMaps;
    ganttReactData.linkList = list;
  };

  const updateViewAfterLinks = async () => {
    const view = getView();
    if (view && typeof view.updateViewData === 'function') {
      try {
        await view.updateViewData(true);
      } catch {
        // 视图还没挂载时不阻塞数据更新
      }
    }
    bump();
    await nextTick();
    bump();
  };

  const applyLinkList = async (list: any[]) => {
    rebuildLinkMaps(list);
    await updateViewAfterLinks();
  };

  const setTaskLinks = async (links: any) => {
    await applyLinkList(normalizeLinks(links || []));
  };

  const addTaskLink = async (link: any) => {
    const current = getCurrentLinks().slice();
    const keys = new Set<string>(current.map((item) => item.key));
    const opts = computeTaskLinkOpts.value;
    const inputs = Array.isArray(link) ? link : [link];
    inputs.forEach((raw) => {
      if (!raw) {
        return;
      }
      const normalized = normalizeLink(raw, opts);
      if (normalized.key && !keys.has(normalized.key)) {
        keys.add(normalized.key);
        current.push(normalized);
      }
    });
    await applyLinkList(current);
    return { links: getCurrentLinks() };
  };

  const clearTaskLinks = async () => {
    await applyLinkList([]);
  };

  const removeTaskLink = async (fromOrLink: any) => {
    const args = Array.isArray(fromOrLink) ? fromOrLink : [fromOrLink];
    const isMatch = (link: any) => {
      return args.some((arg: any) => {
        if (arg === null || arg === undefined) {
          return false;
        }
        if (typeof arg === 'object') {
          if (arg.key !== undefined && String(arg.key) === String(link.key)) {
            return true;
          }
          let hasField = false;
          if (arg.from !== undefined) {
            hasField = true;
            if (getRowId(arg.from) !== String(link.from)) {
              return false;
            }
          }
          if (arg.to !== undefined) {
            hasField = true;
            if (getRowId(arg.to) !== String(link.to)) {
              return false;
            }
          }
          if (arg.type !== undefined) {
            hasField = true;
            if (Number(arg.type) !== Number(link.type)) {
              return false;
            }
          }
          return hasField;
        }
        return String(link.from) === String(arg) || String(link.key) === String(arg);
      });
    };
    const rest = getCurrentLinks().filter((link) => !isMatch(link));
    await applyLinkList(rest);
    return { links: getCurrentLinks() };
  };

  const getTaskLinkInfo = (rowOrRowid: any) => {
    const table = getTable();
    const rowid = getRowId(rowOrRowid);
    const row = rowOrRowid && typeof rowOrRowid === 'object' ? rowOrRowid : getRowById(rowid);
    const allRows = table?.getFullData?.() || table?.getData?.() || table?.internalData?.afterFullData || [];
    const allLinks = getCurrentLinks();
    const fromList = ganttInternalData.linkFromConfMaps?.[rowid] || [];
    const toList = ganttInternalData.linkToConfMaps?.[rowid] || [];
    const rawLinks = [...fromList, ...toList];
    const seen = new Set<string>();
    const rowLinks = rawLinks.filter((link) => {
      if (seen.has(link.key)) {
        return false;
      }
      seen.add(link.key);
      return true;
    });
    return { allLinks, allRows, row, rowLinks };
  };

  const handleTableLinks = () => {
    rebuildLinkMaps(getCurrentLinks());
  };

  const handleTaskLoadLinks = async (links: any) => {
    await setTaskLinks(links);
  };

  const handleUpTaskLinkData = () => {
    const opts = computeTaskLinkOpts.value;
    const list = getCurrentLinks().map((raw) => normalizeLink(raw, opts));
    rebuildLinkMaps(list);
    const view = getView();
    if (view && typeof view.updateViewData === 'function') {
      try {
        const res = view.updateViewData(true);
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      } catch {
        // ignore
      }
    }
    bump();
  };

  const handleUpTaskLinkStyle = ($xeGanttView: any) => {
    if ($xeGanttView) {
      cachedView = $xeGanttView;
    } else {
      getView();
    }
    bump();
  };

  const ensureStyle = () => {
    if (typeof document === 'undefined') {
      return;
    }
    const prefix = $asGantt.prefixCls.value;
    const styleId = `${prefix}-view--chart-extension-style`;
    if (Array.from(document.querySelectorAll('style')).some((el) => el.id === styleId)) {
      return;
    }
    const styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.textContent = [
      `.${prefix}-view--chart-wrapper{position:absolute;top:0;left:0;width:0;height:0;overflow:visible;pointer-events:none;z-index:1;}`,
      `.${prefix}-view--chart-task-wrapper{z-index:2;}`,
      `.${prefix}-view--chart-before-wrapper,.${prefix}-view--chart-after-wrapper{position:absolute;top:0;left:0;overflow:visible;pointer-events:none;}`,
      `.${prefix}-view--chart-before-wrapper{z-index:1;}`,
      `.${prefix}-view--chart-after-wrapper{z-index:3;}`,
      `.${prefix}-view--chart-before-wrapper>svg,.${prefix}-view--chart-after-wrapper>svg{position:absolute;top:0;left:0;display:block;overflow:visible;pointer-events:none;}`,
      `.${prefix}-view--chart-ext-handle{position:absolute;top:0;bottom:0;width:7px;opacity:0;pointer-events:all;cursor:ew-resize;transition:opacity .15s;z-index:4;}`,
      `.${prefix}-view--chart-ext-handle.is--start{left:-4px;}`,
      `.${prefix}-view--chart-ext-handle.is--end{right:-4px;}`,
      `.${prefix}-view--chart-row:hover .${prefix}-view--chart-ext-handle,.${prefix}-view--chart-ext-handle:hover{opacity:1;}`,
      `.${prefix}-view--chart-ext-point{position:absolute;top:50%;width:9px;height:9px;margin-top:-4.5px;border:1px solid #1677ff;border-radius:50%;background:#fff;box-sizing:border-box;pointer-events:all;cursor:crosshair;z-index:5;opacity:0;transition:opacity .15s,transform .15s;}`,
      `.${prefix}-view--chart-ext-point.is--start{left:-12px;}`,
      `.${prefix}-view--chart-ext-point.is--end{right:-12px;}`,
      `.${prefix}-view--chart-row:hover .${prefix}-view--chart-ext-point,.${prefix}-view--chart-ext-point:hover,.${prefix}-view--chart-ext-point.is--hover{opacity:1;}`,
      `.${prefix}-view--chart-ext-point.is--hover{transform:scale(1.25);}`,
      `.${prefix}-view--chart-ext-link{transition:stroke-width .1s;}`,
      `@keyframes ${prefix}-chart-link-flow{to{stroke-dashoffset:-20;}}`,
      `.${prefix}-view--chart-ext-link.is--flow{animation:${prefix}-chart-link-flow 1s linear infinite;}`,
    ].join('');
    document.head.append(styleEl);
  };

  // ---------------------------------------------------------------------------
  // 任务条内容渲染（扩展接管后，必须自行补回原有的默认内容）
  // ---------------------------------------------------------------------------

  const createBarOns = (barParams: any) => {
    const ons: {
      onMouseleave?: (evnt: MouseEvent) => void;
      onMouseover?: (evnt: MouseEvent) => void;
    } = {};
    const { showTooltip } = computeTaskBarOpts.value;
    if (showTooltip) {
      ons.onMouseover = (evnt: MouseEvent) => {
        const { dragBarRow } = ganttInternalData;
        const ttParams = Object.assign({ $event: evnt }, barParams);
        if (!dragBarRow) {
          $asGantt.triggerTaskBarTooltipEvent?.(evnt, ttParams);
        }
        $asGantt.dispatchEvent?.('taskBarMouseenter', ttParams, evnt);
      };
      ons.onMouseleave = (evnt: MouseEvent) => {
        const { dragBarRow } = ganttInternalData;
        const ttParams = Object.assign({ $event: evnt }, barParams);
        if (!dragBarRow) {
          $asGantt.handleTaskBarTooltipLeaveEvent?.(evnt, ttParams);
        }
        $asGantt.dispatchEvent?.('taskBarMouseleave', ttParams, evnt);
      };
    }
    return ons;
  };

  const renderGanttTkBarCont = (params: any, renderParams: any): VNode[] => {
    void previewVersion.value;
    const prefix = $asGantt.prefixCls.value;
    const $asTable = renderParams.$table || getTable();
    const { row } = params;
    const { rowid } = renderParams;
    const scaleUnit = params.scaleType || computeScaleUnit.value;
    const ganttSlots = context.slots || {};
    const taskBarSlot = ganttSlots.taskBar || ganttSlots['task-bar'];
    const taskBarOverviewSlot = ganttSlots.taskBarOverview || ganttSlots['task-bar-overview'];
    const { treeConfig, taskBarMilestoneConfig, taskBarSubviewConfig } = props;
    const { criticalPathFlag } = ganttReactData;
    const criticalRowMaps = ganttInternalData.criticalRowMaps;
    const titleField = computeTitleField.value;
    const progressField = computeProgressField.value;
    const typeField = computeTypeField.value;
    const taskBarOpts = computeTaskBarOpts.value;
    const taskBarMilestoneOpts = computeTaskBarMilestoneOpts.value;
    const taskBarSubviewOpts = computeTaskBarSubviewOpts.value;
    const { showOverview, barStyle: subBarStyle } = taskBarSubviewOpts;
    const tableReactData = $asTable?.reactData || {};
    const { pendingRowFlag } = tableReactData;
    const pendingRowMaps = $asTable?.internalData?.pendingRowMaps;

    const barParams: any = {
      ...params,
      $gantt: $asGantt,
      source: params.source || SOURCE_TYPE,
      type: params.type || VIEW_TYPE,
      scaleType: scaleUnit,
    };
    const ctOns = createBarOns(barParams);

    const {
      showProgress,
      showCriticalPath,
      showContent,
      contentMethod,
      barStyle,
      moveable,
      resizable,
      linkCreatable,
    } = taskBarOpts;
    const isBarRowStyle = isFunction(barStyle);
    const barStyObj: any = barStyle
      ? isBarRowStyle
        ? barStyle(barParams)
        : barStyle
      : {};
    const barRound = barStyObj?.round;
    const barBgColor = barStyObj?.bgColor;
    const barCompletedBgColor = barStyObj?.completedBgColor;
    const barHtmlStyle = barStyObj?.style;

    let title = formatText(get(row, titleField));
    const progressValue = showProgress
      ? Math.min(100, Math.max(0, toNumber(get(row, progressField))))
      : 0;
    const renderTaskType = getTaskType(get(row, typeField));
    const isMilestone = !!(
      hasEnableConf(taskBarMilestoneConfig, taskBarMilestoneOpts) &&
      hasMilestoneTask(renderTaskType)
    );
    const isSubview = !!(
      hasEnableConf(taskBarSubviewConfig, taskBarSubviewOpts) &&
      hasSubviewTask(renderTaskType)
    );
    const cacheStyle: Record<string, any> = {};
    const vpStyle: Record<string, any> = { width: `${progressValue || 0}%` };
    if (!isMilestone) {
      if (barBgColor) {
        cacheStyle[`--${prefix}-view-task-bar-background-color`] = barBgColor;
      }
      if (barCompletedBgColor) {
        cacheStyle[`--${prefix}-view-task-bar-completed-background-color`] = barCompletedBgColor;
      }
    }
    if (barHtmlStyle) {
      Object.assign(cacheStyle, barHtmlStyle);
    }

    let cbVNs: any[] = [];
    if (contentMethod) {
      title = formatText(contentMethod({ row, title, scaleType: scaleUnit }));
    }

    if (isSubview && treeConfig && rowChildren(row)?.length > 0) {
      const children = rowChildren(row) as any[];
      if (isExpanded(rowid)) {
        if (showOverview) {
          cbVNs.push(
            <div class={`${prefix}-view--chart-subview-wrapper is--overview`} key="vcso">
              <div
                class={[
                  `${prefix}-view--chart-subview-row`,
                  {
                    'is--progress': showProgress,
                    'is--round': barRound,
                    'is--move': moveable,
                  },
                ]}
                key={rowid}
                rowid={rowid}
              >
                <div
                  class={[
                    taskBarOverviewSlot
                      ? `${prefix}-view--chart-subview-custom-bar`
                      : `${prefix}-view--chart-subview-bar`,
                    `is--${renderTaskType}`,
                  ]}
                  rowid={rowid}
                >
                  {taskBarOverviewSlot ? (
                    <div
                      class={`${prefix}-view--chart-subview-custom-bar-content-wrapper`}
                      key="cbc"
                    >
                      {$asGantt.callSlot(taskBarOverviewSlot, barParams)}
                    </div>
                  ) : (
                    <div class={`${prefix}-view--chart-subview-bar-content-wrapper`}>
                      {showContent ? (
                        <div class={`${prefix}-view--chart-content`}>{title}</div>
                      ) : null}
                    </div>
                  )}
                </div>
              </div>
            </div>,
          );
        }
      } else {
        const cbcVNs: any[] = [];
        eachTree(
          children,
          (childRow: any) => {
            if (!$asTable) {
              return;
            }
            const childBarParams: any = {
              $gantt: $asGantt,
              source: SOURCE_TYPE,
              type: VIEW_TYPE,
              scaleType: scaleUnit,
              row: childRow,
              $rowIndex: $asTable.getRowIndex(childRow),
              rowIndex: $asTable.getVMRowIndex(childRow),
              _rowIndex: $asTable.getVTRowIndex(childRow),
            };
            const childCtParams = { ...childBarParams };
            const childOns = createBarOns(childCtParams);
            const isChildBarRowStyle = isFunction(subBarStyle);
            const childBarStyObj: any = Object.assign(
              {},
              (barStyle ? (isBarRowStyle ? barStyle(childBarParams) : barStyle) : {}) || {},
              (subBarStyle
                ? isChildBarRowStyle
                  ? subBarStyle(childBarParams)
                  : subBarStyle
                : {}) || {},
            );
            const childRound = childBarStyObj.round;
            const childBgColor = childBarStyObj.bgColor;
            const childCompletedBgColor = childBarStyObj.completedBgColor;
            const childBarHtmlStyle = childBarStyObj.style;
            const childRowid = $asTable.getRowid(childRow);
            let childTitle = formatText(get(childRow, titleField));
            const childProgressValue = showProgress
              ? Math.min(100, Math.max(0, toNumber(get(childRow, progressField))))
              : 0;
            const childRenderTaskType = getTaskType(get(childRow, typeField));
            const isChildMilestone = !!(
              hasEnableConf(taskBarMilestoneConfig, taskBarMilestoneOpts) &&
              hasMilestoneTask(childRenderTaskType)
            );
            const isChildSubview = !!(
              hasEnableConf(taskBarSubviewConfig, taskBarSubviewOpts) &&
              hasSubviewTask(childRenderTaskType)
            );
            if (isChildSubview) {
              return;
            }
            const childVbStyle: Record<string, any> = {};
            const childVpStyle: Record<string, any> = {
              width: `${childProgressValue || 0}%`,
            };
            if (!isChildMilestone) {
              if (childBgColor) {
                childVbStyle[`--${prefix}-view-task-bar-background-color`] = childBgColor;
              }
              if (childCompletedBgColor) {
                childVpStyle[`--${prefix}-view-task-bar-completed-background-color`] =
                  childCompletedBgColor;
              }
            }
            if (childBarHtmlStyle) {
              Object.assign(childVbStyle, childBarHtmlStyle);
            }
            if (contentMethod) {
              childTitle = formatText(
                contentMethod({ row: childRow, title: childTitle, scaleType: scaleUnit }),
              );
            }
            cbcVNs.push(
              <div
                class={[
                  `${prefix}-view--chart-subview-row`,
                  `is--${childRenderTaskType}`,
                  {
                    'is--progress': showProgress,
                    'is--critical':
                      showCriticalPath &&
                      criticalPathFlag &&
                      criticalRowMaps?.has?.(childRowid),
                    'is--round': childRound,
                    'is--move': moveable,
                    'row--pending': !!pendingRowFlag && !!pendingRowMaps?.get?.(childRowid),
                  },
                ]}
                key={childRowid}
                rowid={childRowid}
              >
                <div
                  class={[
                    taskBarSlot
                      ? `${prefix}-view--chart-subview-custom-bar`
                      : `${prefix}-view--chart-subview-bar`,
                    `is--${childRenderTaskType}`,
                  ]}
                  onClick={(evnt: MouseEvent) => {
                    evnt.stopPropagation();
                    $asGantt.handleTaskBarClickEvent(evnt, childCtParams);
                  }}
                  onDblclick={(evnt: MouseEvent) => {
                    evnt.stopPropagation();
                    $asGantt.handleTaskBarDblclickEvent(evnt, childCtParams);
                  }}
                  onMousedown={(evnt: MouseEvent) => {
                    evnt.stopPropagation();
                    handleTaskBarModnEvent(evnt, childCtParams);
                  }}
                  rowid={childRowid}
                  style={childVbStyle}
                >
                  {taskBarSlot ? (
                    <div
                      class={`${prefix}-view--chart-subview-custom-bar-content-wrapper`}
                      key="cbc"
                      {...childOns}
                    >
                      {$asGantt.callSlot(taskBarSlot, childCtParams)}
                    </div>
                  ) : (
                    <div
                      class={`${prefix}-view--chart-subview-bar-content-wrapper`}
                      {...childOns}
                    >
                      {showProgress ? (
                        <div class={`${prefix}-view--chart-progress`} style={childVpStyle} />
                      ) : null}
                      {showContent ? (
                        <div class={`${prefix}-view--chart-content`}>{childTitle}</div>
                      ) : null}
                    </div>
                  )}
                </div>
              </div>,
            );
          },
          { children: $asTable?.getComputeMaps?.().computeTreeOpts?.value?.childrenField },
        );
        cbVNs.push(
          <div class={`${prefix}-view--chart-subview-wrapper is--inline`} key="vcsc">
            {cbcVNs}
          </div>,
        );
      }
    } else if (taskBarSlot) {
      cbVNs.push(
        <div
          class={`${prefix}-view--chart-custom-bar-content-wrapper`}
          key="cbc"
          {...ctOns}
        >
          {$asGantt.callSlot(taskBarSlot, barParams)}
        </div>,
      );
    } else if (isMilestone) {
      const { icon, iconStatus, iconStyle } = taskBarMilestoneOpts;
      const tbmParams = { $gantt: $asGantt, row };
      const iconClass: string = icon ? (isFunction(icon) ? icon(tbmParams) : icon) : '';
      const iconStatusClass =
        (iconStatus ? (isFunction(iconStatus) ? iconStatus(tbmParams) : iconStatus) : '') || '';
      const iconSty: Record<string, any> | undefined = iconStyle
        ? Object.assign({}, isFunction(iconStyle) ? iconStyle(tbmParams) : iconStyle)
        : undefined;
      cbVNs.push(
        <div class={`${prefix}-view--chart-milestone-wrapper`} key="vcm" {...ctOns}>
          <div
            class={[
              `${prefix}-view--chart-milestone-icon`,
              iconStatusClass ? `theme--${iconStatusClass}` : '',
            ]}
            style={iconSty}
          >
            {iconClass ? (
              <i class={iconClass} />
            ) : (
              <i>
                <FlagFilled />
              </i>
            )}
          </div>
          {showContent ? (
            <div class={`${prefix}-view--chart-milestone-content`}>{title}</div>
          ) : null}
        </div>,
      );
    } else {
      cbVNs.push(
        <div class={`${prefix}-view--chart-bar-content-wrapper`} key="vbc" {...ctOns}>
          {showProgress ? (
            <div class={`${prefix}-view--chart-progress`} style={vpStyle} />
          ) : null}
          {showContent ? <div class={`${prefix}-view--chart-content`}>{title}</div> : null}
        </div>,
      );
    }

    if (!isSubview) {
      if (resizable) {
        cbVNs.push(
          <span
            class={`${prefix}-view--chart-ext-handle is--start`}
            key="ext-resize-start"
            onMousedown={(evnt: MouseEvent) => {
              evnt.preventDefault();
              evnt.stopPropagation();
              handleTaskBarResizeStartMousedownEvent(evnt);
            }}
            rowid={rowid}
          />,
          <span
            class={`${prefix}-view--chart-ext-handle is--end`}
            key="ext-resize-end"
            onMousedown={(evnt: MouseEvent) => {
              evnt.preventDefault();
              evnt.stopPropagation();
              handleTaskBarResizeEndMousedownEvent(evnt);
            }}
            rowid={rowid}
          />,
        );
      }
      if (linkCreatable) {
        const hovered = hoverPoint.value;
        cbVNs.push(
          <span
            class={[
              `${prefix}-view--chart-ext-point is--start`,
              { 'is--hover': hovered?.rowid === rowid && hovered?.point === 'start' },
            ]}
            data-point="start"
            key="ext-link-start"
            onMousedown={(evnt: MouseEvent) => {
              evnt.preventDefault();
              evnt.stopPropagation();
              handleTaskCreateLinkStartMousedownEvent(evnt);
            }}
            onMouseout={(evnt: MouseEvent) => {
              handleTaskCreateLinkPointMouseoutEvent(evnt);
            }}
            onMouseover={(evnt: MouseEvent) => {
              handleTaskCreateLinkPointMouseoverEvent(evnt);
            }}
            rowid={rowid}
          />,
          <span
            class={[
              `${prefix}-view--chart-ext-point is--end`,
              { 'is--hover': hovered?.rowid === rowid && hovered?.point === 'end' },
            ]}
            data-point="end"
            key="ext-link-end"
            onMousedown={(evnt: MouseEvent) => {
              evnt.preventDefault();
              evnt.stopPropagation();
              handleTaskCreateLinkEndMousedownEvent(evnt);
            }}
            onMouseout={(evnt: MouseEvent) => {
              handleTaskCreateLinkPointMouseoutEvent(evnt);
            }}
            onMouseover={(evnt: MouseEvent) => {
              handleTaskCreateLinkPointMouseoverEvent(evnt);
            }}
            rowid={rowid}
          />,
        );
      }
    }

    return cbVNs;
  };

  // 子视图是否会展开、以及读取子节点，都来自 table 的树配置
  const rowChildren = (row: any) => {
    try {
      const table: any = getTable();
      const treeOpts = table?.getComputeMaps?.().computeTreeOpts?.value || {};
      return row[treeOpts.childrenField] || [];
    } catch {
      return [];
    }
  };

  const isExpanded = (rowid: string) => {
    try {
      const table: any = getTable();
      return !!(table?.reactData?.treeExpandedFlag && table?.internalData?.treeExpandedMaps?.get?.(rowid));
    } catch {
      return false;
    }
  };

  // ---------------------------------------------------------------------------
  // 拖动、缩放
  // ---------------------------------------------------------------------------

  const getDateValue = (row: any, field: string) => {
    const value = get(row, field);
    if (['', null, undefined].includes(value)) {
      return null;
    }
    try {
      const date = toStringDate(value, computeDateFormat.value);
      return date && !Number.isNaN(date.getTime()) ? date : null;
    } catch {
      return null;
    }
  };

  const formatLikeSource = (date: Date, sourceValue: any) => {
    if (sourceValue instanceof Date) {
      return new Date(date);
    }
    if (typeof sourceValue === 'number') {
      return date.getTime();
    }
    const format = computeDateFormat.value;
    if (format) {
      return toDateString(date, format);
    }
    if (typeof sourceValue === 'string') {
      const text = sourceValue.trim();
      if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(text)) {
        return toDateString(date, 'yyyy-MM-dd');
      }
      if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}\s+\d{1,2}:\d{2}$/.test(text)) {
        return toDateString(date, 'yyyy-MM-dd HH:mm');
      }
    }
    return toDateString(date, 'yyyy-MM-dd HH:mm:ss');
  };

  const shiftByOffset = (date: Date, offset: number) => {
    const step = computeScaleStep.value || 1;
    return shiftDate(date, computeScaleUnit.value, offset * step);
  };

  const patchRow = (row: any, patch: Record<string, any>) => {
    const table: any = getTable();
    if (!table) {
      Object.assign(row, patch);
      return Promise.resolve();
    }
    let result: any;
    try {
      result = table.setRow(row, patch);
    } catch {
      Object.assign(row, patch);
      result = null;
    }
    return Promise.resolve(result).then(async () => {
      const view = getView();
      if (view && typeof view.updateViewData === 'function') {
        try {
          await view.updateViewData(true);
        } catch {
          // ignore
        }
      }
    });
  };

  const getDragBarElement = (evnt: MouseEvent) => {
    const prefix = $asGantt.prefixCls.value;
    const target = (evnt.currentTarget || evnt.target) as HTMLElement | null;
    if (!target?.closest) {
      return null;
    }
    return target.closest(
      `.${prefix}-view--chart-bar, .${prefix}-view--chart-custom-bar, ` +
        `.${prefix}-view--chart-subview-bar, .${prefix}-view--chart-subview-custom-bar`,
    ) as HTMLElement | null;
  };

  const captureBarPreview = (el: HTMLElement | null) => {
    if (!el) {
      return null;
    }
    const left = Number.parseFloat(el.style.left);
    const width = Number.parseFloat(el.style.width);
    return {
      el,
      originalLeft: el.style.left,
      originalWidth: el.style.width,
      baseLeft: Number.isFinite(left) ? left : 0,
      baseWidth: Number.isFinite(width) ? width : el.getBoundingClientRect().width,
    };
  };

  const restoreBarPreview = (
    preview: null | {
      el: HTMLElement;
      originalLeft: string;
      originalWidth: string;
    },
  ) => {
    if (!preview) {
      return;
    }
    preview.el.style.left = preview.originalLeft;
    preview.el.style.width = preview.originalWidth;
  };

  const updateViewAfterDrop = async () => {
    const view = getView();
    if (view && typeof view.updateViewData === 'function') {
      try {
        await view.updateViewData(true);
      } catch {
        // ignore
      }
    }
  };

  const handleTaskBarModnEvent = (evnt: MouseEvent, params: any) => {
    if (evnt.button !== 0) {
      return;
    }
    const taskBarOpts = computeTaskBarOpts.value;
    if (!taskBarOpts.moveable) {
      return;
    }
    const row = params.row;
    const table: any = getTable();
    const view = getView();
    if (!row || !table) {
      return;
    }
    const startField = computeStartField.value;
    const endField = computeEndField.value;
    const startDate = getDateValue(row, startField);
    const endDate = getDateValue(row, endField);
    if (!startDate || !endDate) {
      return;
    }
    const moveOpts = computeTaskBarMoveOpts.value;
    const linkInfo = getTaskLinkInfo(row);
    const startParams = {
      $gantt: $asGantt,
      row,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    };
    if (isFunction(moveOpts.moveStartMethod) && !moveOpts.moveStartMethod(startParams)) {
      return;
    }
    evnt.preventDefault();
    evnt.stopPropagation();

    const startX = evnt.clientX;
    const cellWidth = Math.max(1, view?.reactData?.viewCellWidth || 100);
    const barPreview = captureBarPreview(getDragBarElement(evnt));
    const originalStart = get(row, startField);
    const originalEnd = get(row, endField);
    let lastOffset = 0;
    let lastDx = 0;
    let moved = false;

    $asGantt.dispatchEvent?.('taskMoveStart', startParams, evnt);

    const onMouseMove = (moveEvnt: MouseEvent) => {
      if (moveEvnt.buttons === 0) {
        return;
      }
      const dx = moveEvnt.clientX - startX;
      if (dx === lastDx) {
        return;
      }
      lastDx = dx;
      moved ||= dx !== 0;
      if (barPreview) {
        barPreview.el.style.left = `${barPreview.baseLeft + dx}px`;
        bump();
      }
      const offset = Math.round(dx / cellWidth);
      if (offset !== lastOffset) {
        lastOffset = offset;
        const targetStartDate = shiftByOffset(startDate, offset);
        const targetEndDate = shiftByOffset(endDate, offset);
        const dragParams = {
          ...startParams,
          startDate: new Date(targetStartDate),
          endDate: new Date(targetEndDate),
          linkInfo,
          offsetSize: offset,
          targetStartDate,
          targetEndDate,
        };
        $asGantt.dispatchEvent?.('taskMoveDrag', dragParams, moveEvnt);
      }
    };

    const cleanup = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    const onMouseUp = async (upEvnt: MouseEvent) => {
      cleanup();
      if (!moved) {
        return;
      }
      const offset = Math.round((upEvnt.clientX - startX) / cellWidth);
      if (offset === 0) {
        restoreBarPreview(barPreview);
        bump();
        return;
      }
      const targetStartDate = shiftByOffset(startDate, offset);
      const targetEndDate = shiftByOffset(endDate, offset);
      const endParams = {
        ...startParams,
        startDate: new Date(targetStartDate),
        endDate: new Date(targetEndDate),
        linkInfo,
        offsetSize: offset,
        targetStartDate,
        targetEndDate,
      };
      let allow = true;
      if (isFunction(moveOpts.moveEndMethod)) {
        try {
          allow = await moveOpts.moveEndMethod(endParams);
        } catch {
          allow = false;
        }
      }
      if (!allow) {
        restoreBarPreview(barPreview);
        bump();
        return;
      }
      const startValue = formatLikeSource(targetStartDate, originalStart);
      const endValue = formatLikeSource(targetEndDate, originalEnd);
      if (isFunction(moveOpts.moveSetMethod)) {
        moveOpts.moveSetMethod({ ...endParams, startValue, endValue });
        await updateViewAfterDrop();
      } else {
        await patchRow(row, { [startField]: startValue, [endField]: endValue });
      }
      bump();
      $asGantt.dispatchEvent?.('taskMoveEnd', endParams, upEvnt);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const getResizeRowFromEvent = (evnt: MouseEvent) => {
    const target = (evnt.currentTarget || evnt.target) as HTMLElement | null;
    const rowid = target?.getAttribute?.('rowid');
    if (!rowid) {
      return null;
    }
    return { rowid, row: getRowById(rowid) };
  };

  const startResizeDrag = (evnt: MouseEvent, resizeType: PointSide) => {
    if (evnt.button !== 0) {
      return;
    }
    const taskBarOpts = computeTaskBarOpts.value;
    if (!taskBarOpts.resizable) {
      return;
    }
    const resizeOpts = computeTaskBarResizeOpts.value;
    if (resizeType === 'start' && resizeOpts.allowStart === false) {
      return;
    }
    if (resizeType === 'end' && resizeOpts.allowEnd === false) {
      return;
    }
    const resizeRow = getResizeRowFromEvent(evnt);
    const row = resizeRow?.row;
    const table: any = getTable();
    const view = getView();
    if (!row || !table) {
      return;
    }
    const startField = computeStartField.value;
    const endField = computeEndField.value;
    const startDate = getDateValue(row, startField);
    const endDate = getDateValue(row, endField);
    if (!startDate || !endDate) {
      return;
    }
    const startParams = {
      $gantt: $asGantt,
      row,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      resizeType,
    };
    if (isFunction(resizeOpts.resizeStartMethod) && !resizeOpts.resizeStartMethod(startParams)) {
      return;
    }
    evnt.preventDefault();
    evnt.stopPropagation();

    const startX = evnt.clientX;
    const cellWidth = Math.max(1, view?.reactData?.viewCellWidth || 100);
    const barPreview = captureBarPreview(getDragBarElement(evnt));
    const minPreviewWidth = barPreview
      ? Math.min(barPreview.baseWidth, Math.max(1, cellWidth))
      : 0;
    const clampPreviewDx = (dx: number) => {
      if (!barPreview) {
        return dx;
      }
      if (resizeType === 'start') {
        const maxDx = Math.max(0, barPreview.baseWidth - minPreviewWidth);
        return Math.min(dx, maxDx);
      }
      const minDx = -Math.max(0, barPreview.baseWidth - minPreviewWidth);
      return Math.max(dx, minDx);
    };
    const originalStart = get(row, startField);
    const originalEnd = get(row, endField);
    let lastOffset = 0;
    let lastPreviewDx = 0;
    let moved = false;

    $asGantt.dispatchEvent?.('taskResizeStart', startParams, evnt);

    const onMouseMove = (moveEvnt: MouseEvent) => {
      if (moveEvnt.buttons === 0) {
        return;
      }
      const dx = moveEvnt.clientX - startX;
      const previewDx = clampPreviewDx(dx);
      if (previewDx === lastPreviewDx) {
        return;
      }
      lastPreviewDx = previewDx;
      moved ||= dx !== 0;
      if (barPreview) {
        if (resizeType === 'start') {
          barPreview.el.style.left = `${barPreview.baseLeft + previewDx}px`;
          barPreview.el.style.width = `${Math.max(minPreviewWidth, barPreview.baseWidth - previewDx)}px`;
        } else {
          barPreview.el.style.width = `${Math.max(minPreviewWidth, barPreview.baseWidth + previewDx)}px`;
        }
        bump();
      }
      const offset = Math.round(previewDx / cellWidth);
      if (offset !== lastOffset) {
        lastOffset = offset;
        let targetStartDate = new Date(startDate);
        let targetEndDate = new Date(endDate);
        if (resizeType === 'start') {
          targetStartDate = shiftByOffset(startDate, offset);
        } else {
          targetEndDate = shiftByOffset(endDate, offset);
        }
        const invalid =
          resizeType === 'start'
            ? targetStartDate.getTime() >= targetEndDate.getTime()
            : targetEndDate.getTime() <= targetStartDate.getTime();
        if (!invalid) {
          const dragParams = {
            ...startParams,
            startDate: new Date(targetStartDate),
            endDate: new Date(targetEndDate),
            offsetSize: offset,
            targetStartDate,
            targetEndDate,
          };
          $asGantt.dispatchEvent?.('taskResizeDrag', dragParams, moveEvnt);
        }
      }
    };

    const cleanup = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    const onMouseUp = async (upEvnt: MouseEvent) => {
      cleanup();
      if (!moved) {
        return;
      }
      const previewDx = clampPreviewDx(upEvnt.clientX - startX);
      const offset = Math.round(previewDx / cellWidth);
      if (offset === 0) {
        restoreBarPreview(barPreview);
        bump();
        return;
      }
      let targetStartDate = new Date(startDate);
      let targetEndDate = new Date(endDate);
      if (resizeType === 'start') {
        targetStartDate = shiftByOffset(startDate, offset);
      } else {
        targetEndDate = shiftByOffset(endDate, offset);
      }
      const invalid =
        resizeType === 'start'
          ? targetStartDate.getTime() >= targetEndDate.getTime()
          : targetEndDate.getTime() <= targetStartDate.getTime();
      if (invalid) {
        restoreBarPreview(barPreview);
        bump();
        return;
      }
      const endParams = {
        ...startParams,
        startDate: new Date(targetStartDate),
        endDate: new Date(targetEndDate),
        offsetSize: offset,
        targetStartDate,
        targetEndDate,
      };
      let allow = true;
      if (isFunction(resizeOpts.resizeEndMethod)) {
        try {
          allow = await resizeOpts.resizeEndMethod(endParams);
        } catch {
          allow = false;
        }
      }
      if (!allow) {
        restoreBarPreview(barPreview);
        bump();
        return;
      }
      const startValue = formatLikeSource(targetStartDate, originalStart);
      const endValue = formatLikeSource(targetEndDate, originalEnd);
      if (isFunction(resizeOpts.resizeSetMethod)) {
        resizeOpts.resizeSetMethod({ ...endParams, startValue, endValue });
        await updateViewAfterDrop();
      } else {
        await patchRow(row, { [startField]: startValue, [endField]: endValue });
      }
      if (barPreview?.el.classList.contains('is--milestone')) {
        barPreview.el.style.width = barPreview.originalWidth;
      }
      bump();
      $asGantt.dispatchEvent?.('taskResizeEnd', endParams, upEvnt);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const handleTaskBarResizeStartMousedownEvent = (evnt: MouseEvent) => {
    startResizeDrag(evnt, 'start');
  };
  const handleTaskBarResizeEndMousedownEvent = (evnt: MouseEvent) => {
    startResizeDrag(evnt, 'end');
  };

  // ---------------------------------------------------------------------------
  // 创建依赖连线
  // ---------------------------------------------------------------------------

  const getPointInfoFromElement = (el: Element | null) => {
    if (!el) {
      return null;
    }
    const target = (el.closest?.('[data-point]') || el) as HTMLElement;
    const rowEl = target.closest?.('[rowid]') as HTMLElement | null;
    if (!rowEl) {
      return null;
    }
    const rowid = rowEl.getAttribute('rowid');
    if (!rowid) {
      return null;
    }
    const attr = target.dataset.point;
    const point: PointSide =
      attr === 'start' || attr === 'end'
        ? attr
        : target.classList.contains('is--end')
          ? 'end'
          : 'start';
    return { rowid, point };
  };

  const findLinkDropTarget = (evnt: MouseEvent) => {
    const taskWrapper = getTaskWrapper();
    if (!taskWrapper) {
      return null;
    }
    const elements = document.elementsFromPoint
      ? document.elementsFromPoint(evnt.clientX, evnt.clientY)
      : [document.elementFromPoint(evnt.clientX, evnt.clientY)];
    for (const el of elements) {
      if (!el || !taskWrapper.contains(el)) {
        continue;
      }
      const pointInfo = getPointInfoFromElement(el);
      if (pointInfo) {
        return pointInfo;
      }
      const rowEl = (el as HTMLElement).closest?.('[rowid]') as HTMLElement | null;
      if (rowEl) {
        const rowid = rowEl.getAttribute('rowid');
        if (rowid) {
          const rect = rowEl.getBoundingClientRect();
          return {
            rowid,
            point: (evnt.clientX >= rect.left + rect.width / 2 ? 'end' : 'start') as PointSide,
          };
        }
      }
    }
    return null;
  };

  const startLinkCreate = (evnt: MouseEvent, fallbackPoint: PointSide) => {
    if (evnt.button !== 0) {
      return;
    }
    const taskBarOpts = computeTaskBarOpts.value;
    if (!taskBarOpts.linkCreatable) {
      return;
    }
    const pointInfo = getPointInfoFromElement((evnt.currentTarget || evnt.target) as Element) || {
      rowid: (evnt.currentTarget as HTMLElement | null)?.getAttribute?.('rowid') || '',
      point: fallbackPoint,
    };
    if (!pointInfo.rowid) {
      return;
    }
    const table: any = getTable();
    const fromRow = getRowById(pointInfo.rowid);
    if (!table || !fromRow) {
      return;
    }
    evnt.preventDefault();
    evnt.stopPropagation();
    const linkOpts = computeTaskLinkOpts.value;

    if (
      isFunction(linkOpts.createStartMethod) &&
      !linkOpts.createStartMethod({
        $gantt: $asGantt,
        fromPoint: pointInfo.point,
        fromRow,
      })
    ) {
      return;
    }

    if (linkCreateCleanup) {
      linkCreateCleanup();
    }
    const fromRowid = pointInfo.rowid;
    const fromPoint = pointInfo.point;
    ganttReactData.dragLinkFromStore = {
      rowid: fromRowid,
      type: fromPoint === 'end' ? 1 : 0,
    };
    ganttInternalData.dragLinkToStore = { rowid: null, type: 0 };
    const taskWrapper = getTaskWrapper();
    const rootRect = taskWrapper?.getBoundingClientRect();
    dragLinkPreview.value = {
      fromRowid,
      fromPoint,
      toRowid: null,
      toPoint: null,
      x: (evnt.clientX || 0) - (rootRect?.left || 0),
      y: (evnt.clientY || 0) - (rootRect?.top || 0),
    };
    bump();

    const onMouseMove = (moveEvnt: MouseEvent) => {
      const wrapper = getTaskWrapper();
      const rect = wrapper?.getBoundingClientRect();
      const targetInfo = findLinkDropTarget(moveEvnt);
      dragLinkPreview.value = {
        fromRowid,
        fromPoint,
        toRowid: targetInfo?.rowid || null,
        toPoint: targetInfo?.point || null,
        x: moveEvnt.clientX - (rect?.left || 0),
        y: moveEvnt.clientY - (rect?.top || 0),
      };
      if (targetInfo) {
        hoverPoint.value = targetInfo;
        ganttInternalData.dragLinkToStore = {
          rowid: targetInfo.rowid,
          type: targetInfo.point === 'end' ? 1 : 0,
        };
      } else {
        hoverPoint.value = null;
        ganttInternalData.dragLinkToStore = { rowid: null, type: 0 };
      }
      bump();
    };

    const cleanup = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      ganttReactData.dragLinkFromStore = { rowid: null, type: 0 };
      ganttInternalData.dragLinkToStore = { rowid: null, type: 0 };
      hoverPoint.value = null;
      dragLinkPreview.value = null;
      linkCreateCleanup = null;
      bump();
    };

    const onMouseUp = async (upEvnt: MouseEvent) => {
      const targetInfo = findLinkDropTarget(upEvnt);
      const preview = dragLinkPreview.value;
      const toPoint = targetInfo?.point || preview?.toPoint;
      const toRowid = targetInfo?.rowid || preview?.toRowid;
      cleanup();
      if (!toRowid || !toPoint || toRowid === fromRowid) {
        return;
      }
      const toRow = getRowById(toRowid);
      if (!toRow) {
        return;
      }
      const type = getLinkTypeBySides(fromPoint, toPoint);
      const link = { from: fromRowid, to: toRowid, type };
      if (isFunction(linkOpts.createEndMethod)) {
        let allow = false;
        try {
          allow = await linkOpts.createEndMethod({
            $gantt: $asGantt,
            fromPoint,
            fromRow,
            toPoint,
            toRow,
          });
        } catch {
          allow = false;
        }
        if (!allow) {
          return;
        }
      }
      if (isFunction(linkOpts.createSetMethod)) {
        linkOpts.createSetMethod({
          $gantt: $asGantt,
          fromPoint,
          fromRow,
          link,
          toPoint,
          toRow,
        });
      } else {
        await addTaskLink(link);
      }
    };

    linkCreateCleanup = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      ganttReactData.dragLinkFromStore = { rowid: null, type: 0 };
      ganttInternalData.dragLinkToStore = { rowid: null, type: 0 };
      hoverPoint.value = null;
      dragLinkPreview.value = null;
      linkCreateCleanup = null;
      bump();
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const handleTaskCreateLinkStartMousedownEvent = (evnt: MouseEvent) => {
    startLinkCreate(evnt, 'start');
  };
  const handleTaskCreateLinkEndMousedownEvent = (evnt: MouseEvent) => {
    startLinkCreate(evnt, 'end');
  };
  const handleTaskCreateLinkPointMouseoverEvent = (evnt: MouseEvent) => {
    const info = getPointInfoFromElement((evnt.currentTarget || evnt.target) as Element);
    if (info) {
      hoverPoint.value = info;
    }
  };
  const handleTaskCreateLinkPointMouseoutEvent = (evnt: MouseEvent) => {
    const info = getPointInfoFromElement((evnt.currentTarget || evnt.target) as Element);
    if (info && hoverPoint.value?.rowid === info.rowid && hoverPoint.value?.point === info.point) {
      hoverPoint.value = null;
    }
  };

  // ---------------------------------------------------------------------------
  // 依赖线绘制
  // ---------------------------------------------------------------------------

  const buildLinkPath = (
    sx: number,
    sy: number,
    tx: number,
    ty: number,
    fromPoint: PointSide,
    toPoint: PointSide,
    fromRect: any,
    toRect: any,
  ) => {
    const sourceDir = fromPoint === 'end' ? 1 : -1;
    const exitX = sx + sourceDir * LINK_GAP;
    const approachX = toPoint === 'start' ? tx - LINK_GAP : tx + LINK_GAP;
    const isNatural = (approachX - exitX) * sourceDir > 0;
    let laneY: number;
    if (isNatural) {
      laneY = sy === ty ? sy : (sy + ty) / 2;
    } else if (sy === ty) {
      laneY = Math.max(fromRect.bottom, toRect.bottom) + 8;
    } else {
      laneY = (sy + ty) / 2;
    }
    return {
      d: `M ${sx} ${sy} H ${exitX} V ${laneY} H ${approachX} V ${ty} H ${tx}`,
      // 命中区避开两端的连线圆点，否则连线命中层会挡住圆点的 mousedown。
      hitD: `M ${exitX} ${sy} V ${laneY} H ${approachX}`,
    };
  };

  const buildLinkRenderModel = () => {
    ensureStyle();
    // 读取这些响应式字段，确保滚动、折叠、hover 时都能重新绘制
    void previewVersion.value;
    void ganttReactData.linkList;
    void ganttReactData.activeLink;
    void ganttReactData.criticalPathFlag;
    const viewNow = getView();
    void viewNow?.reactData?.scrollYTop;
    void viewNow?.reactData?.viewCellWidth;
    void hoverLinkKey.value;
    void hoverPoint.value;
    void dragLinkPreview.value;

    const taskWrapper = getTaskWrapper();
    const prefix = $asGantt.prefixCls.value;
    const model: any[] = [];
    if (!taskWrapper) {
      return { model, previewPath: '', prefix };
    }
    const rootRect = taskWrapper.getBoundingClientRect();
    const barRects: Record<string, any> = {};
    const registerRect = (rowid: null | string, bar: Element | null, overwrite: boolean) => {
      if (!rowid || !bar || (!overwrite && barRects[rowid])) {
        return;
      }
      const scaleEl = bar as HTMLElement;
      const rect = scaleEl.getBoundingClientRect();
      barRects[rowid] = {
        left: rect.left - rootRect.left,
        right: rect.right - rootRect.left,
        top: rect.top - rootRect.top,
        bottom: rect.bottom - rootRect.top,
        width: rect.width,
        height: rect.height,
      };
    };
    const directRows = Array.from(taskWrapper.children) as HTMLElement[];
    directRows.forEach((rowEl) => {
      registerRect(rowEl.getAttribute('rowid'), rowEl.firstElementChild, true);
    });
    const subRows = Array.from(
      taskWrapper.querySelectorAll(`.${prefix}-view--chart-subview-row`),
    ) as HTMLElement[];
    subRows.forEach((rowEl) => {
      registerRect(rowEl.getAttribute('rowid'), rowEl.firstElementChild, false);
    });

    const linkOpts = computeTaskLinkOpts.value;
    const activeKey = ganttReactData.activeLink?.key;
    getCurrentLinks().forEach((link) => {
      const fromRect = barRects[String(link.from)];
      const toRect = barRects[String(link.to)];
      if (!fromRect || !toRect) {
        return;
      }
      const [fromPoint, toPoint] = getLinkSidesByType(Number(link.type));
      const sx = fromPoint === 'end' ? fromRect.right : fromRect.left;
      const tx = toPoint === 'end' ? toRect.right : toRect.left;
      const sy = (fromRect.top + fromRect.bottom) / 2;
      const ty = (toRect.top + toRect.bottom) / 2;
      const { d, hitD } = buildLinkPath(sx, sy, tx, ty, fromPoint, toPoint, fromRect, toRect);
      const hovered = hoverLinkKey.value === link.key || activeKey === link.key;
      const baseColor =
        link.leColor ||
        (link.leStatus ? getStatusColor(link.leStatus) : '') ||
        linkOpts.lineColor ||
        getStatusColor(linkOpts.lineStatus);
      const baseWidth = Number(link.leWidth ?? linkOpts.lineWidth ?? 1.5) || 1.5;
      const arrowDir = toPoint === 'start' ? 1 : -1;
      const arrow = link.swArrow !== false;
      let arrowPoints = '';
      if (arrow) {
        const len = 9;
        const half = 4.5;
        const bx = tx - arrowDir * len;
        arrowPoints = `${tx},${ty} ${bx},${ty - half} ${bx},${ty + half}`;
      }
      model.push({
        key: link.key,
        link,
        d,
        hitD,
        color: baseColor,
        width: hovered ? baseWidth + 0.8 : baseWidth,
        dash: link.leType === 'dashed' || link.leType === 'flowDashed' ? '6 4' : '',
        flow: link.leType === 'flowDashed',
        hovered,
        arrow,
        arrowPoints,
      });
    });

    let previewPath = '';
    const preview = dragLinkPreview.value;
    if (preview) {
      const fromRect = barRects[preview.fromRowid];
      if (fromRect) {
        const sx = preview.fromPoint === 'end' ? fromRect.right : fromRect.left;
        const sy = (fromRect.top + fromRect.bottom) / 2;
        const exitX = sx + (preview.fromPoint === 'end' ? 1 : -1) * LINK_GAP;
        previewPath = `M ${sx} ${sy} H ${exitX} L ${preview.x} ${preview.y}`;
      }
    }

    return { model, previewPath, prefix };
  };

  const renderTaskLinks = (layer: 'after' | 'before'): VNode[] => {
    const { model, previewPath, prefix } = buildLinkRenderModel();
    const children: any[] = [];
    if (layer === 'before') {
      model.forEach((item) => {
        children.push(
          h('path', {
            key: `before-${item.key}`,
            class: [
              `${prefix}-view--chart-ext-link`,
              {
                'is--flow': item.flow,
                'is--active': item.hovered,
              },
            ],
            d: item.d,
            fill: 'none',
            stroke: item.color,
            'stroke-width': item.width,
            'stroke-dasharray': item.dash || undefined,
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
          }),
        );
      });
      if (previewPath) {
        children.push(
          h('path', {
            key: 'preview-link',
            d: previewPath,
            fill: 'none',
            stroke: '#1677ff',
            'stroke-width': 1.5,
            'stroke-dasharray': '4 4',
            'stroke-linecap': 'round',
          }),
        );
      }
    } else {
      model.forEach((item) => {
        const events: Record<string, any> = {
          onMouseover: () => {
            if (!computeTaskLinkOpts.value.isHover) {
            	return;
            }

            hoverLinkKey.value = item.key;
            bump();
          },
          onMouseout: () => {
            if (hoverLinkKey.value !== item.key) {
            	return;
            }

            hoverLinkKey.value = '';
            bump();
          },
          onClick: (evnt: MouseEvent) => {
            const params = getLinkEventParams(item.link);
            $asGantt.dispatchEvent?.('taskLinkClick', params, evnt);
          },
          onDblclick: (evnt: MouseEvent) => {
            const params = getLinkEventParams(item.link);
            $asGantt.dispatchEvent?.('taskLinkDblclick', params, evnt);
            const opts = computeTaskLinkOpts.value;
            if (opts.isDblclickToRemove) {
              void (async () => {
                let allow = true;
                if (isFunction(opts.beforeRemoveMethod)) {
                  try {
                    allow = await opts.beforeRemoveMethod({
                      $gantt: $asGantt,
                      fromRow: params.fromRow,
                      linkItem: item.link,
                      toRow: params.toRow,
                    });
                  } catch {
                    allow = false;
                  }
                }
                if (allow) {
                  await removeTaskLink(item.link);
                  if (isFunction(opts.afterRemoveMethod)) {
                    try {
                      opts.afterRemoveMethod({
                        $gantt: $asGantt,
                        fromRow: params.fromRow,
                        linkItem: item.link,
                        toRow: params.toRow,
                      });
                    } catch {
                      // ignore callback errors
                    }
                  }
                }
              })();
            }
          },
        };
        const groupChildren: any[] = [
          h('path', {
            key: `hit-${item.key}`,
            d: item.hitD || item.d,
            fill: 'none',
            stroke: 'rgba(0,0,0,0)',
            'stroke-width': 12,
            style: { pointerEvents: 'stroke', cursor: 'pointer' },
          }),
        ];
        if (item.arrow) {
          groupChildren.push(
            h('polygon', {
              key: `arrow-${item.key}`,
              points: item.arrowPoints,
              fill: item.color,
              style: { pointerEvents: 'none' },
            }),
          );
        }
        children.push(
          h(
            'g',
            {
              key: `link-${item.key}`,
              class: `${prefix}-view--chart-ext-link-group`,
              ...events,
            },
            groupChildren,
          ),
        );
      });
      if (previewPath) {
        children.push(
          h('path', {
            key: 'preview-link-after',
            d: previewPath,
            fill: 'none',
            stroke: '#1677ff',
            'stroke-width': 1.5,
            'stroke-dasharray': '4 4',
            'stroke-linecap': 'round',
            style: { pointerEvents: 'none' },
          }),
        );
      }
    }

    const svg = h(
      'svg',
      {
        key: `gantt-chart-link-${layer}`,
        class: `${prefix}-view--chart-ext-link-svg is--${layer}`,
        style: {
          position: 'absolute',
          top: '0',
          left: '0',
          display: 'block',
          overflow: 'visible',
          pointerEvents: 'none',
        },
      },
      children,
    );
    return [svg];
  };

  const getLinkEventParams = (link: any) => {
    const table: any = getTable();
    const fromRow = getRowById(link.from);
    const toRow = getRowById(link.to);
    const row = fromRow || toRow;
    let rowIndex = -1;
    let _rowIndex = -1;
    try {
      if (table && row) {
        rowIndex = table.getRowIndex?.(row) ?? -1;
        _rowIndex = table.getVTRowIndex?.(row) ?? -1;
      }
    } catch {
      // ignore
    }
    return {
      $gantt: $asGantt,
      fromRow,
      toRow,
      linkItem: link,
      row,
      rowIndex,
      _rowIndex,
      source: SOURCE_TYPE,
      type: VIEW_TYPE,
    };
  };

  const renderGanttTaskChartBefores = () => renderTaskLinks('before');
  const renderGanttTaskChartAfters = () => renderTaskLinks('after');

  return {
    addTaskLink,
    clearTaskLinks,
    getTaskLinkInfo,
    getTaskLinks: getCurrentLinks,
    removeTaskLink,
    setTaskLinks,
    handleTableLinks,
    handleTaskBarModnEvent,
    handleTaskBarResizeEndMousedownEvent,
    handleTaskBarResizeStartMousedownEvent,
    handleTaskCreateLinkEndMousedownEvent,
    handleTaskCreateLinkPointMouseoutEvent,
    handleTaskCreateLinkPointMouseoverEvent,
    handleTaskCreateLinkStartMousedownEvent,
    handleTaskLoadLinks,
    handleUpTaskLinkData,
    handleUpTaskLinkStyle,
    renderGanttTaskChartBefores,
    renderGanttTaskChartAfters,
    renderGanttTkBarCont,
  };
}

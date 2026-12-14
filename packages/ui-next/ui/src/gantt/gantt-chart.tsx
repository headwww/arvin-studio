import type { Ref, VNode } from 'vue';

import type { AsComponentStyleType } from '../table/types/common';
import type {
  AsTableConstructor,
  AsTablePrivateMethods,
} from '../table/types/table';
import type {
  AsGanttConstructor,
  AsGanttDefines,
  AsGanttPrivateMethods,
  AsGanttSlots,
} from './types/gantt';
import type {
  AsGanttViewConstructor,
  AsGanttViewPrivateMethods,
} from './types/gantt-view';

import { defineComponent, inject, onMounted, onUnmounted, ref } from 'vue';

import { FlagFilled } from '@arvin-studio/icons';
import { eachTree, get, isFunction, toNumber } from '@arvin-studio/kit';

import {
  formatText,
  getCellRestHeight,
  hasEnableConf,
  isEnableConf,
} from '../table/util';
import { getTaskType, hasMilestoneTask, hasSubviewTask } from './util';

const sourceType = 'gantt';
const viewType = 'chart';

interface TaskBarParams {
  $gantt: AsGanttConstructor & AsGanttPrivateMethods;
  $rowIndex: number;
  _rowIndex: number;
  row: any;
  rowIndex: number;
  scaleType: AsGanttDefines.ColumnScaleType;
  source: string;
  type: string;
}

/**
 * 甘特图任务条、进度、依赖线图层。
 *
 * 对应 vxe-gantt 的 gantt-chart，负责：
 * - 任务条/里程碑/子视图的渲染与交互
 * - 左侧依赖线（before）与右侧依赖线（after）的挂载位置
 * - 当前时间线 now-line
 */
export default defineComponent({
  name: 'AsGanttViewChart',
  setup() {
    const $asGantt = inject(
      '$asGantt',
      {} as AsGanttConstructor & AsGanttPrivateMethods,
    );
    const $asGanttView = inject(
      '$asGanttView',
      {} as AsGanttViewConstructor & AsGanttViewPrivateMethods,
    );

    const {
      props: ganttProps,
      context: ganttContext,
      reactData: ganttReactData,
      internalData: ganttInternalData,
      prefixCls,
    } = $asGantt;

    const {
      reactData: ganttViewReactData,
      internalData: ganttViewInternalData,
    } = $asGanttView;

    const {
      computeProgressField,
      computeTitleField,
      computeTypeField,
      computeTaskBarOpts,
      computeScaleUnit,
      computeTaskLinkOpts,
      computeTaskBarMilestoneOpts,
      computeTaskBarSubviewOpts,
    } = $asGantt.getComputeMaps();

    const { computeNowLineLeft } = $asGanttView.getComputeMaps();

    const refElem = ref<HTMLDivElement>();
    const refTaskWrapperElem = ref() as Ref<HTMLDivElement>;
    const refChartBeforeWrapperElem = ref() as Ref<HTMLDivElement>;
    const refChartAfterWrapperElem = ref() as Ref<HTMLDivElement>;
    const refNowLineElem = ref() as Ref<HTMLDivElement>;

    /**
     * 创建任务条的 tooltip 事件。
     *
     * 子视图的子任务需要用自己的行参数，否则 tooltip 会显示父任务的内容。
     */
    const createBarOns = (params: TaskBarParams) => {
      const ons: {
        onMouseleave?: (evnt: MouseEvent) => void;
        onMouseover?: (evnt: MouseEvent) => void;
      } = {};
      const { showTooltip } = computeTaskBarOpts.value;
      if (showTooltip) {
        ons.onMouseover = (evnt: MouseEvent) => {
          const { dragBarRow } = ganttInternalData;
          const ttParams = Object.assign({ $event: evnt }, params);
          if (!dragBarRow) {
            $asGantt.triggerTaskBarTooltipEvent(evnt, ttParams);
          }
          $asGantt.dispatchEvent('taskBarMouseenter', ttParams, evnt);
        };
        ons.onMouseleave = (evnt: MouseEvent) => {
          const { dragBarRow } = ganttInternalData;
          const ttParams = Object.assign({ $event: evnt }, params);
          if (!dragBarRow) {
            $asGantt.handleTaskBarTooltipLeaveEvent(evnt, ttParams);
          }
          $asGantt.dispatchEvent('taskBarMouseleave', ttParams, evnt);
        };
      }
      return ons;
    };

    const renderTaskBar = (
      asTable: AsTableConstructor & AsTablePrivateMethods,
      row: any,
      rowid: string,
      rowIndex: number,
      $rowIndex: number,
      _rowIndex: number,
      rowChildren: any[],
      isExpandTree: boolean,
    ) => {
      const prefix = prefixCls.value;
      const tableReactData = asTable.reactData;
      const { resizeHeightFlag, pendingRowFlag } = tableReactData;
      const tableInternalData = asTable.internalData;
      const { fullAllDataRowIdData, pendingRowMaps } = tableInternalData;
      const { computeCellOpts, computeDefaultRowHeight, computeTreeOpts } =
        asTable.getComputeMaps();
      const cellOpts = computeCellOpts.value;
      const defaultRowHeight = computeDefaultRowHeight.value;
      const treeOpts = computeTreeOpts.value;
      const childrenField = treeOpts.childrenField;

      const ganttSlots = ganttContext.slots as unknown as AsGanttSlots;
      const taskBarSlot = ganttSlots.taskBar || ganttSlots['task-bar'];
      const taskBarOverviewSlot =
        ganttSlots.taskBarOverview || ganttSlots['task-bar-overview'];

      const { treeConfig, taskBarMilestoneConfig, taskBarSubviewConfig } =
        ganttProps;
      const { activeLink, activeBarRowid, criticalPathFlag } = ganttReactData;
      const { criticalRowMaps } = ganttInternalData;
      const titleField = computeTitleField.value;
      const progressField = computeProgressField.value;
      const typeField = computeTypeField.value;
      const taskBarOpts = computeTaskBarOpts.value;
      const taskBarMilestoneOpts = computeTaskBarMilestoneOpts.value;
      const taskBarSubviewOpts = computeTaskBarSubviewOpts.value;
      const { showOverview, barStyle: subBarStyle } = taskBarSubviewOpts;
      const scaleUnit = computeScaleUnit.value;

      const barParams: TaskBarParams = {
        $gantt: $asGantt,
        source: sourceType,
        type: viewType,
        scaleType: scaleUnit,
        row,
        $rowIndex,
        rowIndex,
        _rowIndex,
      };
      const ctParams = { ...barParams };
      const ctOns = createBarOns(ctParams);

      const {
        showProgress,
        showCriticalPath,
        showContent,
        contentMethod,
        barStyle,
        moveable,
      } = taskBarOpts;
      const isBarRowStyle = isFunction(barStyle);
      const barStyObj = ((barStyle
        ? isBarRowStyle
          ? barStyle(barParams)
          : barStyle
        : {}) || {}) as AsGanttDefines.DefaultBarStyleConfig;
      const barRound = barStyObj.round;
      const barBgColor = barStyObj.bgColor;
      const barCompletedBgColor = barStyObj.completedBgColor;
      const barHtmlStyle = barStyObj.style;
      const rowRest = fullAllDataRowIdData.get(rowid);
      const cellHeight =
        resizeHeightFlag && rowRest
          ? getCellRestHeight(rowRest, cellOpts, defaultRowHeight)
          : 0;

      let title = formatText(get(row, titleField));
      const progressValue = showProgress
        ? Math.min(100, Math.max(0, toNumber(get(row, progressField))))
        : 0;
      const renderTaskType = getTaskType(get(row, typeField));

      const isMilestone = !!(
        hasEnableConf(taskBarMilestoneConfig, taskBarMilestoneOpts) &&
        hasMilestoneTask(renderTaskType)
      );

      const vbStyle: AsComponentStyleType = {};
      const vpStyle: AsComponentStyleType = {
        width: `${progressValue || 0}%`,
      };
      if (!isMilestone && isBarRowStyle) {
        if (barBgColor) {
          vbStyle[`--${prefix}-view-task-bar-background-color`] = barBgColor;
        }
        if (barCompletedBgColor) {
          vbStyle[`--${prefix}-view-task-bar-completed-background-color`] =
            barCompletedBgColor;
        }
      }
      if (barHtmlStyle) {
        Object.assign(vbStyle, barHtmlStyle);
      }

      let cbVNs: VNode[] = [];
      if ($asGantt.renderGanttTkBarCont) {
        cbVNs = $asGantt.renderGanttTkBarCont(ctParams, {
          $gantt: $asGantt,
          $table: asTable,
          rowid,
        });
      } else {
        const isSubview = !!(
          hasEnableConf(taskBarSubviewConfig, taskBarSubviewOpts) &&
          hasSubviewTask(renderTaskType)
        );

        if (contentMethod) {
          title = formatText(
            contentMethod({ row, title, scaleType: scaleUnit }),
          );
        }

        if (isSubview && treeConfig && rowChildren && rowChildren.length > 0) {
          if (isExpandTree) {
            if (showOverview) {
              cbVNs.push(
                <div
                  class={`${prefix}-view--chart-subview-wrapper is--overview`}
                  key="vcso"
                >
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
                        <div
                          class={`${prefix}-view--chart-subview-bar-content-wrapper`}
                        >
                          {showContent ? (
                            <div class={`${prefix}-view--chart-content`}>
                              {title}
                            </div>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>
                </div>,
              );
            }
          } else {
            const cbcVNs: VNode[] = [];
            eachTree(
              rowChildren,
              (childRow) => {
                const childBarParams: TaskBarParams = {
                  $gantt: $asGantt,
                  source: sourceType,
                  type: viewType,
                  scaleType: scaleUnit,
                  row: childRow,
                  $rowIndex: asTable.getRowIndex(childRow),
                  rowIndex: asTable.getVMRowIndex(childRow),
                  _rowIndex: asTable.getVTRowIndex(childRow),
                };
                const childCtParams = { ...childBarParams };
                const childOns = createBarOns(childCtParams);
                const isChildBarRowStyle = isFunction(subBarStyle);
                const childBarStyObj = Object.assign(
                  {},
                  (barStyle
                    ? isBarRowStyle
                      ? barStyle(childBarParams)
                      : barStyle
                    : {}) || {},
                  (subBarStyle
                    ? isChildBarRowStyle
                      ? subBarStyle(childBarParams)
                      : subBarStyle
                    : {}) || {},
                ) as AsGanttDefines.DefaultBarStyleConfig;
                const childRound = childBarStyObj.round;
                const childBgColor = childBarStyObj.bgColor;
                const childCompletedBgColor = childBarStyObj.completedBgColor;
                const childBarHtmlStyle = childBarStyObj.style;

                const childRowid = asTable.getRowid(childRow);
                let childTitle = formatText(get(childRow, titleField));
                const childProgressValue = showProgress
                  ? Math.min(
                      100,
                      Math.max(0, toNumber(get(childRow, progressField))),
                    )
                  : 0;
                const childRenderTaskType = getTaskType(
                  get(childRow, typeField),
                );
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

                const childVbStyle: AsComponentStyleType = {};
                const childVpStyle: AsComponentStyleType = {
                  width: `${childProgressValue || 0}%`,
                };
                if (!isChildMilestone) {
                  if (childBgColor) {
                    childVbStyle[`--${prefix}-view-task-bar-background-color`] =
                      childBgColor;
                  }
                  if (childCompletedBgColor) {
                    childVpStyle[
                      `--${prefix}-view-task-bar-completed-background-color`
                    ] = childCompletedBgColor;
                  }
                }

                // 已废弃
                if ((childBarStyObj as any).top) {
                  childVbStyle.top = (childBarStyObj as any).top;
                }

                if (childBarHtmlStyle) {
                  Object.assign(childVbStyle, childBarHtmlStyle);
                }

                if (contentMethod) {
                  childTitle = formatText(
                    contentMethod({
                      row: childRow,
                      title: childTitle,
                      scaleType: scaleUnit,
                    }),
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
                          criticalRowMaps.has(childRowid),
                        'is--round': childRound,
                        'is--move': moveable,
                        'row--pending':
                          !!pendingRowFlag && !!pendingRowMaps.get(childRowid),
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
                        $asGantt.handleTaskBarDblclickEvent(
                          evnt,
                          childCtParams,
                        );
                      }}
                      onMousedown={(evnt: MouseEvent) => {
                        evnt.stopPropagation();
                        if ($asGantt.handleTaskBarModnEvent) {
                          $asGantt.handleTaskBarModnEvent(evnt, childCtParams);
                        }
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
                            <div
                              class={`${prefix}-view--chart-progress`}
                              style={childVpStyle}
                            />
                          ) : null}
                          {showContent ? (
                            <div class={`${prefix}-view--chart-content`}>
                              {childTitle}
                            </div>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>,
                );
              },
              { children: childrenField },
            );

            cbVNs.push(
              <div
                class={`${prefix}-view--chart-subview-wrapper is--inline`}
                key="vcsc"
              >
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
          const iconClass: string = icon
            ? isFunction(icon)
              ? icon(tbmParams)
              : icon
            : '';
          const iconStatusClass =
            (iconStatus
              ? isFunction(iconStatus)
                ? iconStatus(tbmParams)
                : iconStatus
              : '') || '';
          const iconSty: Record<string, any> | undefined = iconStyle
            ? Object.assign(
                {},
                isFunction(iconStyle) ? iconStyle(tbmParams) : iconStyle,
              )
            : undefined;
          cbVNs.push(
            <div
              class={`${prefix}-view--chart-milestone-wrapper`}
              key="vcm"
              {...ctOns}
            >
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
                <div class={`${prefix}-view--chart-milestone-content`}>
                  {title}
                </div>
              ) : null}
            </div>,
          );
        } else {
          cbVNs.push(
            <div
              class={`${prefix}-view--chart-bar-content-wrapper`}
              key="vbc"
              {...ctOns}
            >
              {showProgress ? (
                <div class={`${prefix}-view--chart-progress`} style={vpStyle} />
              ) : null}
              {showContent ? (
                <div class={`${prefix}-view--chart-content`}>{title}</div>
              ) : null}
            </div>,
          );
        }
      }

      return (
        <div
          class={[
            `${prefix}-view--chart-row`,
            `is--${renderTaskType}`,
            {
              'is--progress': showProgress,
              'is--critical':
                showCriticalPath &&
                criticalPathFlag &&
                criticalRowMaps.has(rowid),
              'row--pending': !!pendingRowFlag && !!pendingRowMaps.get(rowid),
              'is--round': barRound,
              'is--move': moveable,
            },
          ]}
          key={rowid}
          onContextmenu={(evnt: MouseEvent) => {
            $asGantt.handleTaskBarContextmenuEvent(evnt, ctParams);
          }}
          onDragstart={(evnt: DragEvent) => {
            if (ganttInternalData.dragBarRow) {
              evnt.preventDefault();
            }
          }}
          rowid={rowid}
          style={{
            height: `${cellHeight}px`,
          }}
        >
          <div
            class={[
              taskBarSlot
                ? `${prefix}-view--chart-custom-bar`
                : `${prefix}-view--chart-bar`,
              `is--${renderTaskType}`,
              {
                'is--active': activeBarRowid === rowid,
                'active--link':
                  !!activeLink &&
                  (rowid === `${activeLink.from}` ||
                    rowid === `${activeLink.to}`),
              },
            ]}
            onClick={(evnt: MouseEvent) => {
              $asGantt.handleTaskBarClickEvent(evnt, barParams);
            }}
            onDblclick={(evnt: MouseEvent) => {
              $asGantt.handleTaskBarDblclickEvent(evnt, barParams);
            }}
            onMousedown={(evnt: MouseEvent) => {
              if ($asGantt.handleTaskBarModnEvent) {
                $asGantt.handleTaskBarModnEvent(evnt, barParams);
              }
            }}
            rowid={rowid}
            style={vbStyle}
          >
            {cbVNs}
          </div>
        </div>
      );
    };

    const renderTaskRows = (
      asTable: AsTableConstructor & AsTablePrivateMethods,
      tableData: any[],
    ) => {
      const tableProps = asTable.props;
      const { treeConfig } = tableProps;
      const tableReactData = asTable.reactData;
      const { treeExpandedFlag } = tableReactData;
      const tableInternalData = asTable.internalData;
      const { fullAllDataRowIdData, treeExpandedMaps } = tableInternalData;
      const { computeTreeOpts } = asTable.getComputeMaps();
      const treeOpts = computeTreeOpts.value;
      const { transform } = treeOpts;
      const childrenField = treeOpts.childrenField;

      const { scrollYLoad } = ganttViewReactData;

      const trVNs: VNode[] = [];
      tableData.forEach((row, $rowIndex) => {
        const rowid = asTable.getRowid(row);
        const rowRest = fullAllDataRowIdData.get(rowid);
        let rowIndex = $rowIndex;
        let _rowIndex = -1;
        if (rowRest) {
          rowIndex = rowRest.index;
          _rowIndex = rowRest._index;
        }
        let isExpandTree = false;
        let rowChildren: any[] = [];

        if (treeConfig) {
          rowChildren = row[childrenField];
          isExpandTree = !!(
            treeExpandedFlag &&
            rowChildren &&
            rowChildren.length > 0 &&
            treeExpandedMaps.get(rowid)
          );
        }

        trVNs.push(
          renderTaskBar(
            asTable,
            row,
            rowid,
            rowIndex,
            $rowIndex,
            _rowIndex,
            rowChildren,
            isExpandTree,
          ),
        );

        // 如果是树形表格
        if (treeConfig && isExpandTree && !scrollYLoad && !transform) {
          trVNs.push(...renderTaskRows(asTable, rowChildren));
        }
      });
      return trVNs;
    };

    const renderVN = () => {
      const prefix = prefixCls.value;
      const $asTable = ganttViewInternalData.asTable;
      const { dragLinkFromStore } = ganttReactData;
      const { tableData } = ganttViewReactData;
      const nowLineLeft = computeNowLineLeft.value;
      const taskLinkOpts = computeTaskLinkOpts.value;
      const taskBarOpts = computeTaskBarOpts.value;
      const { isCurrent, isHover } = taskLinkOpts;
      const { linkCreatable } = taskBarOpts;
      const { slots: ganttSlots } = ganttContext;
      const taskNowLineSlot =
        ganttSlots.taskNowLine || ganttSlots['task-now-line'];

      return (
        <div
          class={[
            `${prefix}-view--chart-wrapper`,
            {
              'is--cl-drag': dragLinkFromStore.rowid,
            },
          ]}
          ref={refElem}
        >
          {nowLineLeft > 0 && (
            <div
              class={`${prefix}-view--chart-now-line`}
              ref={refNowLineElem}
              style={{
                left: `${nowLineLeft}px`,
              }}
            >
              {taskNowLineSlot ? taskNowLineSlot({}) : []}
            </div>
          )}
          {!!$asGantt.renderGanttTaskChartBefores && (
            <div
              class={[
                `${prefix}-view--chart-before-wrapper`,
                {
                  'link--current': isCurrent,
                  'link--hover': isHover,
                },
              ]}
              ref={refChartBeforeWrapperElem}
            >
              {$asTable && isEnableConf(taskLinkOpts)
                ? $asGantt.renderGanttTaskChartBefores()
                : []}
            </div>
          )}
          <div
            class={[
              `${prefix}-view--chart-task-wrapper`,
              {
                'link--current': isCurrent,
                'link--create': linkCreatable,
              },
            ]}
            ref={refTaskWrapperElem}
          >
            {$asTable ? renderTaskRows($asTable, tableData) : []}
          </div>
          {!!$asGantt.renderGanttTaskChartAfters && (
            <div
              class={`${prefix}-view--chart-after-wrapper`}
              ref={refChartAfterWrapperElem}
            >
              {$asTable && isEnableConf(taskLinkOpts)
                ? $asGantt.renderGanttTaskChartAfters()
                : []}
            </div>
          )}
        </div>
      );
    };

    onMounted(() => {
      const { elemStore } = ganttViewInternalData;
      const prefix = 'main-chart-';
      elemStore[`${prefix}now-line`] = refNowLineElem;
      elemStore[`${prefix}task-wrapper`] = refTaskWrapperElem;
      elemStore[`${prefix}before-wrapper`] = refChartBeforeWrapperElem;
      elemStore[`${prefix}after-wrapper`] = refChartAfterWrapperElem;
    });

    onUnmounted(() => {
      const { elemStore } = ganttViewInternalData;
      const prefix = 'main-chart-';
      elemStore[`${prefix}now-line`] = null;
      elemStore[`${prefix}task-wrapper`] = null;
      elemStore[`${prefix}before-wrapper`] = null;
      elemStore[`${prefix}after-wrapper`] = null;
    });

    return renderVN;
  },
});

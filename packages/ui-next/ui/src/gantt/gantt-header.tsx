import type { Ref } from 'vue';

import type { AsComponentSlotType } from '../table/types/common';
import type { GanttLocale } from './locale';
import type {
  AsGanttConstructor,
  AsGanttDefines,
  AsGanttPrivateMethods,
} from './types/gantt';
import type {
  AsGanttViewConstructor,
  AsGanttViewPrivateMethods,
} from './types/gantt-view';

import { defineComponent, inject, onMounted, onUnmounted, ref } from 'vue';

import { isFunction, toDateString, toFormatString } from '@arvin-studio/kit';

import useLocale from '../locale/useLocale';

const sourceType = 'gantt';
const viewType = 'header';

export default defineComponent({
  name: 'AsGanttViewHeader',
  setup() {
    const $asGantt = inject(
      '$asGantt',
      {} as AsGanttConstructor & AsGanttPrivateMethods,
    );
    const $asGanttView = inject(
      '$asGanttView',
      {} as AsGanttViewConstructor & AsGanttViewPrivateMethods,
    );
    const [localeRef] = useLocale('Gantt');

    const { computeMinScale, computeScaleStep, computeTaskViewOpts } =
      $asGantt.getComputeMaps();
    const { reactData, internalData } = $asGanttView;

    const refElem = ref() as Ref<HTMLDivElement>;
    const refHeaderScroll = ref() as Ref<HTMLDivElement>;
    const refHeaderTable = ref() as Ref<HTMLTableElement>;
    const refHeaderXSpace = ref() as Ref<HTMLDivElement>;

    const handleContextmenu = (
      evnt: MouseEvent,
      params: AsGanttDefines.TaskHeaderContextmenuParams,
    ) => {
      // TODO 甘特图右键菜单暂未移植，待 $asGantt 提供该方法后生效
      $asGantt.handleTaskHeaderContextmenuEvent?.(evnt, params);
    };

    const renderVN = () => {
      const prefixCls = $asGantt.prefixCls.value;
      const ganttLocale = localeRef?.value as GanttLocale;
      const { headerGroups, viewCellWidth } = reactData;
      const { todayDateMaps, visibleColumn } = internalData;
      const taskViewOpts = computeTaskViewOpts.value;
      const minScale = computeMinScale.value;
      const scaleStep = computeScaleStep.value;
      const { showNowLine } = taskViewOpts;

      const getWeekLabel = (e: number) => ganttLocale.dayss[`w${e}`] ?? '';

      return (
        <div class={`${prefixCls}-view--header-wrapper`} ref={refElem}>
          <div
            class={`${prefixCls}-view--header-inner-wrapper`}
            onScroll={$asGanttView.triggerHeaderScrollEvent}
            ref={refHeaderScroll}
          >
            <div
              class={`${prefixCls}-body--x-space`}
              ref={refHeaderXSpace}
            ></div>
            <table
              class={`${prefixCls}-view--header-table`}
              ref={refHeaderTable}
            >
              <colgroup>
                {visibleColumn.map((_column, cIndex) => (
                  <col
                    key={cIndex}
                    style={{ width: `${viewCellWidth}px` }}
                  ></col>
                ))}
              </colgroup>
              <thead>
                {headerGroups.map(({ scaleItem, columns }, $rowIndex) => {
                  const {
                    type,
                    titleFormat,
                    titleMethod,
                    headerCellStyle,
                    slots,
                  } = scaleItem;
                  const titleSlot = slots ? slots.title : null;
                  const isLast = $rowIndex === headerGroups.length - 1;
                  const todayValue =
                    isLast && showNowLine ? todayDateMaps[type] : null;

                  return (
                    <tr key={$rowIndex}>
                      {columns.map((column, cIndex) => {
                        const {
                          field,
                          childCount,
                          dateObj,
                          startDateObj,
                          endDateObj,
                        } = column;
                        let label = column.title;

                        if (
                          (isLast ||
                            (minScale &&
                              (minScale.type === 'date' ||
                                minScale.type === 'day') &&
                              (type === 'date' || type === 'day'))) &&
                          scaleStep > 1
                        ) {
                          label = toFormatString(ganttLocale.stepFormat[type], {
                            start: startDateObj,
                            end: endDateObj,
                            eStartLabel: getWeekLabel(startDateObj.e),
                            eEndLabel: getWeekLabel(endDateObj.e),
                          });
                        } else if (type === 'day') {
                          label = toFormatString(
                            ($rowIndex
                              ? ganttLocale.tSimpleFormat
                              : ganttLocale.tFullFormat
                            ).day,
                            {
                              ...dateObj,
                              eLabel: getWeekLabel(dateObj.e),
                            },
                          );
                        } else {
                          label = toFormatString(
                            ($rowIndex
                              ? ganttLocale.tSimpleFormat
                              : ganttLocale.tFullFormat)[type],
                            dateObj,
                          );
                        }

                        const ctParams: AsGanttDefines.TaskViewCellTitleSlotParams =
                          {
                            source: sourceType,
                            type: viewType,
                            column,
                            scaleObj: scaleItem,
                            title: label,
                            dateObj,
                            startDateObj,
                            endDateObj,
                            $rowIndex,
                          };
                        let cellVNs: AsComponentSlotType[] | string = label;
                        if (titleSlot) {
                          cellVNs = $asGantt.callSlot(titleSlot, ctParams);
                        } else if (titleMethod) {
                          cellVNs = String(titleMethod(ctParams));
                        } else if (titleFormat) {
                          cellVNs = toDateString(dateObj.date, titleFormat);
                        }
                        let cellStys: null | Partial<CSSStyleDeclaration> = {};
                        if (headerCellStyle) {
                          cellStys = isFunction(headerCellStyle)
                            ? headerCellStyle(ctParams) || null
                            : headerCellStyle;
                        }

                        return (
                          <th
                            class={[
                              `${prefixCls}-view--header-column`,
                              {
                                'is--now':
                                  showNowLine &&
                                  todayValue &&
                                  todayValue === field,
                              },
                            ]}
                            colspan={childCount || undefined}
                            key={cIndex}
                            onContextmenu={(evnt: MouseEvent) => {
                              handleContextmenu(evnt, ctParams);
                            }}
                            style={(cellStys as any) || undefined}
                            title={titleSlot ? undefined : label}
                          >
                            {cellVNs}
                          </th>
                        );
                      })}
                    </tr>
                  );
                })}
              </thead>
            </table>
          </div>
        </div>
      );
    };

    onMounted(() => {
      const { elemStore } = internalData;
      const prefix = 'main-header-';
      elemStore[`${prefix}wrapper`] = refElem;
      elemStore[`${prefix}scroll`] = refHeaderScroll;
      elemStore[`${prefix}table`] = refHeaderTable;
      elemStore[`${prefix}xSpace`] = refHeaderXSpace;
    });

    onUnmounted(() => {
      const { elemStore } = internalData;
      const prefix = 'main-header-';
      elemStore[`${prefix}wrapper`] = null;
      elemStore[`${prefix}scroll`] = null;
      elemStore[`${prefix}table`] = null;
      elemStore[`${prefix}xSpace`] = null;
    });

    return renderVN;
  },
});

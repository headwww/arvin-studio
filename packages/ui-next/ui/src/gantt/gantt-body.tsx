import type { Ref, VNode } from 'vue';

import type {
  AsTableConstructor,
  AsTableDefines,
  AsTablePrivateMethods,
} from '../table/types/table';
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

import { isFunction } from '@arvin-studio/kit';

import { getPropClass } from '../_util/dom';
import { getCellRestHeight } from '../table/util';
import GanttViewChartComponent from './gantt-chart';

const sourceType = 'gantt';
const viewType = 'body';

type AsGanttBodyTable = AsTableConstructor & AsTablePrivateMethods;

export default defineComponent({
  name: 'AsGanttViewBody',
  setup() {
    const $asGantt = inject(
      '$asGantt',
      {} as AsGanttConstructor & AsGanttPrivateMethods,
    );
    const $asGanttView = inject(
      '$asGanttView',
      {} as AsGanttViewConstructor & AsGanttViewPrivateMethods,
    );

    const { computeScaleUnit, computeTaskViewOpts } = $asGantt.getComputeMaps();
    const { internalData, reactData } = $asGanttView;

    const refElem = ref() as Ref<HTMLDivElement>;
    const refBodyScroll = ref() as Ref<HTMLDivElement>;
    const refBodyTable = ref() as Ref<HTMLTableElement>;
    const refBodyXSpace = ref() as Ref<HTMLDivElement>;
    const refBodyYSpace = ref() as Ref<HTMLDivElement>;

    const renderColumn = (
      asTable: AsGanttBodyTable,
      row: any,
      rowid: string,
      rowIndex: number,
      $rowIndex: number,
      _rowIndex: number,
      column: AsGanttDefines.ViewColumn,
      $columnIndex: number,
    ) => {
      const prefixCls = $asGantt.prefixCls.value;
      const tableReactData = asTable.reactData;
      const { resizeHeightFlag } = tableReactData;
      const tableInternalData = asTable.internalData;
      const { fullAllDataRowIdData, visibleColumn } = tableInternalData;
      const {
        computeCellOpts,
        computeDefaultRowHeight,
        computeResizableOpts,
        computeRowOpts,
      } = asTable.getComputeMaps();
      const cellOpts = computeCellOpts.value;
      const rowOpts = computeRowOpts.value;
      const defaultRowHeight = computeDefaultRowHeight.value;
      const resizableOpts = computeResizableOpts.value;
      const { isAllRowDrag } = resizableOpts;

      const { headerGroups } = reactData;
      const { todayDateMaps } = internalData;
      const taskViewOpts = computeTaskViewOpts.value;
      const { showNowLine, viewStyle } = taskViewOpts;
      const scaleUnit = computeScaleUnit.value;
      const lastHeaderGroup = headerGroups[headerGroups.length - 1];
      const scaleItem = lastHeaderGroup?.scaleItem;
      const { dateObj, endDateObj, field, startDateObj } = column;
      const { cellClassName, cellStyle } = viewStyle || {};
      const todayValue =
        showNowLine && scaleItem ? todayDateMaps[scaleItem.type] : null;

      const rowRest = fullAllDataRowIdData.get(rowid);
      const cellHeight =
        resizeHeightFlag && rowRest
          ? getCellRestHeight(rowRest, cellOpts, defaultRowHeight)
          : 0;

      const ctParams = {
        $gantt: $asGantt,
        source: sourceType,
        type: viewType,
        scaleType: scaleUnit,
        dateObj,
        startDateObj,
        endDateObj,
        row,
        column,
        $rowIndex,
        rowIndex,
        _rowIndex,
      };

      const tdVNs: VNode[] = [];
      if (isAllRowDrag && rowOpts.resizable) {
        const cellParams = {
          $table: asTable,
          $grid: null,
          $gantt: $asGantt,
          seq: -1,
          rowid,
          row,
          rowIndex,
          $rowIndex,
          _rowIndex,
          column: visibleColumn[0]!,
          columnIndex: 0,
          $columnIndex: 0,
          _columnIndex: 0,
          fixed: '',
          source: sourceType,
          type: viewType,
          isHidden: false,
          isEdit: false,
          level: -1,
          prefixCls: asTable.prefixCls.value,
        } as unknown as AsTableDefines.CellRenderBodyParams;
        tdVNs.push(
          <div
            class={`${prefixCls}-view-cell--row-resizable`}
            onDblclick={(evnt) =>
              asTable.handleRowResizeDblclickEvent(evnt, cellParams)
            }
            onMousedown={(evnt) =>
              asTable.handleRowResizeMousedownEvent(evnt, cellParams)
            }
          ></div>,
        );
      }

      const cellSty = Object.assign(
        {},
        (isFunction(cellStyle) ? cellStyle(ctParams) : cellStyle) || {},
        { height: `${cellHeight}px` },
      );

      return (
        <td
          class={[
            `${prefixCls}-view--body-column`,
            {
              'is--now': showNowLine && todayValue === field,
            },
            getPropClass(cellClassName, ctParams),
          ]}
          key={cellClassName || cellStyle ? field : $columnIndex}
          onClick={(evnt) => {
            $asGantt.handleTaskCellClickEvent?.(evnt, { row, column });
          }}
          onContextmenu={(evnt) => {
            $asGantt.handleTaskBodyContextmenuEvent?.(evnt, ctParams);
          }}
          onDblclick={(evnt) => {
            $asGantt.handleTaskCellDblclickEvent?.(evnt, { row, column });
          }}
          style={cellSty as any}
        >
          {tdVNs}
        </td>
      );
    };

    const renderRows = (asTable: AsGanttBodyTable, tableData: any[]) => {
      const prefixCls = $asGantt.prefixCls.value;
      const tableProps = asTable.props;
      const { treeConfig, stripe, editConfig } = tableProps;
      const tableReactData = asTable.reactData;
      const {
        isRowGroupStatus,
        pendingRowFlag,
        selectRadioRow,
        treeExpandedFlag,
      } = tableReactData;
      const tableInternalData = asTable.internalData;
      const { fullAllDataRowIdData, pendingRowMaps, treeExpandedMaps } =
        tableInternalData;
      const {
        computeCheckboxOpts,
        computeRadioOpts,
        computeRowOpts,
        computeTreeOpts,
      } = asTable.getComputeMaps();
      const radioOpts = computeRadioOpts.value;
      const checkboxOpts = computeCheckboxOpts.value;
      const rowOpts = computeRowOpts.value;
      const treeOpts = computeTreeOpts.value;
      const { transform } = treeOpts;
      const childrenField = treeOpts.childrenField || 'children';

      const scaleUnit = computeScaleUnit.value;
      const taskViewOpts = computeTaskViewOpts.value;
      const { viewStyle } = taskViewOpts;
      const { cellClassName, cellStyle, rowClassName, rowStyle } =
        viewStyle || {};

      const { scrollYLoad, tableColumn } = reactData;

      const trVNs: VNode[] = [];
      tableData.forEach((row, $rowIndex) => {
        const rowid = asTable.getRowid(row);
        const rowRest = fullAllDataRowIdData.get(rowid);
        const trOns: Record<string, any> = {};
        let rowIndex = $rowIndex;
        let _rowIndex = -1;
        if (rowRest) {
          rowIndex = rowRest.index;
          _rowIndex = rowRest._index;
        }
        // 是否新增行
        const isNewRow = editConfig ? asTable.isInsertByRow(row) : false;
        // 当前行事件
        if (rowOpts.isHover) {
          trOns.onMouseenter = (evnt: MouseEvent) => {
            asTable.triggerHoverEvent(evnt, { row, rowIndex });
          };
          trOns.onMouseleave = () => {
            asTable.clearHoverRow();
          };
        }
        // 拖拽行事件
        if (rowOpts.drag && !isRowGroupStatus && (!treeConfig || transform)) {
          trOns.onDragstart = asTable.handleRowDragDragstartEvent;
          trOns.onDragend = asTable.handleRowDragDragendEvent;
          trOns.onDragover = asTable.handleRowDragDragoverEvent;
        }
        const rowParams = {
          $gantt: $asGantt,
          source: sourceType,
          type: viewType,
          scaleType: scaleUnit,
          row,
          rowIndex,
          $rowIndex,
          _rowIndex,
        };
        trVNs.push(
          <tr
            class={[
              `${prefixCls}-view--body-row`,
              {
                'row--stripe': stripe && (_rowIndex + 1) % 2 === 0,
                'is--new': isNewRow,
                'row--radio':
                  radioOpts.highlight && asTable.eqRow(selectRadioRow, row),
                'row--checked':
                  checkboxOpts.highlight && asTable.isCheckedByCheckboxRow(row),
                'row--pending': !!pendingRowFlag && !!pendingRowMaps.get(rowid),
              },
              getPropClass(rowClassName, rowParams),
            ]}
            key={
              rowClassName || rowStyle || cellClassName || cellStyle
                ? rowid
                : $rowIndex
            }
            rowid={rowid}
            style={
              rowStyle
                ? isFunction(rowStyle)
                  ? (rowStyle(rowParams) as any)
                  : (rowStyle as any)
                : undefined
            }
            {...trOns}
          >
            {tableColumn.map((column, $columnIndex) =>
              renderColumn(
                asTable,
                row,
                rowid,
                rowIndex,
                $rowIndex,
                _rowIndex,
                column,
                $columnIndex,
              ),
            )}
          </tr>,
        );
        let isExpandTree = false;
        let rowChildren: any[] = [];

        if (treeConfig && !scrollYLoad && !transform) {
          rowChildren = row[childrenField] as any[];
          isExpandTree =
            !!treeExpandedFlag &&
            rowChildren &&
            rowChildren.length > 0 &&
            !!treeExpandedMaps.get(rowid);
        }
        // 如果是树形表格
        if (isExpandTree) {
          trVNs.push(...renderRows(asTable, rowChildren));
        }
      });
      return trVNs;
    };

    const renderVN = () => {
      const prefixCls = $asGantt.prefixCls.value;
      const asTable = internalData.xeTable;
      const { tableColumn, tableData, viewCellWidth } = reactData;

      return (
        <div class={`${prefixCls}-view--body-wrapper`} ref={refElem}>
          <div
            class={`${prefixCls}-view--body-inner-wrapper`}
            onContextmenu={(evnt) => {
              $asGantt.handleTaskBodyContextmenuEvent?.(evnt, {
                source: sourceType,
                type: viewType,
                rowIndex: -1,
                $rowIndex: -1,
                _rowIndex: -1,
              });
            }}
            onScroll={$asGanttView.triggerBodyScrollEvent}
            ref={refBodyScroll}
          >
            <div class={`${prefixCls}-body--x-space`} ref={refBodyXSpace}></div>
            <div class={`${prefixCls}-body--y-space`} ref={refBodyYSpace}></div>
            <table class={`${prefixCls}-view--body-table`} ref={refBodyTable}>
              <colgroup>
                {tableColumn.map((_column, cIndex) => {
                  return (
                    <col
                      key={cIndex}
                      style={{ width: `${viewCellWidth}px` }}
                    ></col>
                  );
                })}
              </colgroup>
              <tbody>{asTable ? renderRows(asTable, tableData) : []}</tbody>
            </table>
            <GanttViewChartComponent />
          </div>
        </div>
      );
    };

    onMounted(() => {
      const { elemStore } = internalData;
      const prefix = 'main-body-';
      elemStore[`${prefix}wrapper`] = refElem;
      elemStore[`${prefix}scroll`] = refBodyScroll;
      elemStore[`${prefix}table`] = refBodyTable;
      elemStore[`${prefix}xSpace`] = refBodyXSpace;
      elemStore[`${prefix}ySpace`] = refBodyYSpace;
    });

    onUnmounted(() => {
      const { elemStore } = internalData;
      const prefix = 'main-body-';
      elemStore[`${prefix}wrapper`] = null;
      elemStore[`${prefix}scroll`] = null;
      elemStore[`${prefix}table`] = null;
      elemStore[`${prefix}xSpace`] = null;
      elemStore[`${prefix}ySpace`] = null;
    });

    return renderVN;
  },
});

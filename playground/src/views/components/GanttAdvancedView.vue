<script lang="ts" setup>
import type { AsGanttProps } from '@arvin-studio/ui';

import { computed, onBeforeUnmount, ref } from 'vue';

import { AsGanttDependencyType, Gantt } from '@arvin-studio/ui';

interface DemoRow {
  end: string;
  id: string;
  progress: number;
  start: string;
  title: string;
}

interface LogItem {
  id: number;
  text: string;
  time: string;
}

type ScaleGranularity = 'day' | 'hour' | 'minute' | 'month' | 'week' | 'year';

type TaskViewScales = NonNullable<AsGanttProps['taskViewConfig']>['scales'];

interface ScalePreset {
  dateFormat: string;
  rows: DemoRow[];
  scales: TaskViewScales;
}

interface DragEventParams {
  $event: Event;
  endDate: Date;
  offsetSize?: number;
  resizeType?: 'end' | 'start';
  row: DemoRow;
  startDate: Date;
  targetEndDate?: Date;
  targetStartDate?: Date;
}

interface DragTooltipData {
  action: string;
  range: string;
  title: string;
  x: number;
  y: number;
}

const initialDayRows: DemoRow[] = [
  {
    id: 'design',
    title: '需求分析',
    start: '2024-03-01',
    end: '2024-03-04',
    progress: 100,
  },
  {
    id: 'visual',
    title: '视觉设计',
    start: '2024-03-03',
    end: '2024-03-07',
    progress: 65,
  },
  {
    id: 'frontend',
    title: '前端开发',
    start: '2024-03-06',
    end: '2024-03-12',
    progress: 40,
  },
  {
    id: 'backend',
    title: '后端联调',
    start: '2024-03-08',
    end: '2024-03-14',
    progress: 30,
  },
  {
    id: 'release',
    title: '上线验收',
    start: '2024-03-13',
    end: '2024-03-17',
    progress: 0,
  },
];

const initialHourRows: DemoRow[] = [
  {
    id: 'design',
    title: '需求分析',
    start: '2024-03-01 06:30',
    end: '2024-03-01 08:30',
    progress: 100,
  },
  {
    id: 'visual',
    title: '视觉设计',
    start: '2024-03-01 08:30',
    end: '2024-03-01 10:00',
    progress: 65,
  },
  {
    id: 'frontend',
    title: '前端开发',
    start: '2024-03-01 08:30',
    end: '2024-03-01 12:30',
    progress: 40,
  },
  {
    id: 'backend',
    title: '后端联调',
    start: '2024-03-01 12:30',
    end: '2024-03-01 13:30',
    progress: 30,
  },
  {
    id: 'release',
    title: '上线验收',
    start: '2024-03-01 12:30',
    end: '2024-03-01 13:30',
    progress: 0,
  },
];

const initialYearRows: DemoRow[] = [
  {
    id: 'design',
    title: '需求分析',
    start: '2021-01-01',
    end: '2022-06-30',
    progress: 100,
  },
  {
    id: 'visual',
    title: '视觉设计',
    start: '2022-01-01',
    end: '2023-12-31',
    progress: 65,
  },
  {
    id: 'frontend',
    title: '前端开发',
    start: '2023-01-01',
    end: '2024-12-31',
    progress: 40,
  },
  {
    id: 'backend',
    title: '后端联调',
    start: '2024-01-01',
    end: '2025-10-31',
    progress: 30,
  },
  {
    id: 'release',
    title: '上线验收',
    start: '2025-06-01',
    end: '2026-06-30',
    progress: 0,
  },
];

const initialMonthRows: DemoRow[] = [
  {
    id: 'design',
    title: '需求分析',
    start: '2024-01-10',
    end: '2024-02-20',
    progress: 100,
  },
  {
    id: 'visual',
    title: '视觉设计',
    start: '2024-02-10',
    end: '2024-04-05',
    progress: 65,
  },
  {
    id: 'frontend',
    title: '前端开发',
    start: '2024-04-01',
    end: '2024-06-30',
    progress: 40,
  },
  {
    id: 'backend',
    title: '后端联调',
    start: '2024-06-15',
    end: '2024-09-30',
    progress: 30,
  },
  {
    id: 'release',
    title: '上线验收',
    start: '2024-09-01',
    end: '2024-12-15',
    progress: 0,
  },
];

const initialWeekRows: DemoRow[] = [
  {
    id: 'design',
    title: '需求分析',
    start: '2024-03-04',
    end: '2024-03-15',
    progress: 100,
  },
  {
    id: 'visual',
    title: '视觉设计',
    start: '2024-03-11',
    end: '2024-03-27',
    progress: 65,
  },
  {
    id: 'frontend',
    title: '前端开发',
    start: '2024-03-18',
    end: '2024-04-05',
    progress: 40,
  },
  {
    id: 'backend',
    title: '后端联调',
    start: '2024-04-01',
    end: '2024-04-19',
    progress: 30,
  },
  {
    id: 'release',
    title: '上线验收',
    start: '2024-04-15',
    end: '2024-04-26',
    progress: 0,
  },
];

const initialMinuteRows: DemoRow[] = [
  {
    id: 'design',
    title: '需求分析',
    start: '2024-03-01 09:00',
    end: '2024-03-01 09:25',
    progress: 100,
  },
  {
    id: 'visual',
    title: '视觉设计',
    start: '2024-03-01 09:10',
    end: '2024-03-01 09:35',
    progress: 65,
  },
  {
    id: 'frontend',
    title: '前端开发',
    start: '2024-03-01 09:25',
    end: '2024-03-01 09:55',
    progress: 40,
  },
  {
    id: 'backend',
    title: '后端联调',
    start: '2024-03-01 09:40',
    end: '2024-03-01 10:15',
    progress: 30,
  },
  {
    id: 'release',
    title: '上线验收',
    start: '2024-03-01 09:50',
    end: '2024-03-01 10:30',
    progress: 0,
  },
];

const scalePresets: Record<ScaleGranularity, ScalePreset> = {
  year: {
    dateFormat: 'yyyy-MM-dd',
    rows: initialYearRows,
    scales: [{ type: 'year' }],
  },
  month: {
    dateFormat: 'yyyy-MM-dd',
    rows: initialMonthRows,
    scales: [{ type: 'year' }, { type: 'month' }],
  },
  week: {
    dateFormat: 'yyyy-MM-dd',
    rows: initialWeekRows,
    scales: [{ type: 'month' }, { type: 'week' }],
  },
  day: {
    dateFormat: 'yyyy-MM-dd',
    rows: initialDayRows,
    scales: [{ type: 'month' }, { type: 'date' }],
  },
  hour: {
    dateFormat: 'yyyy-MM-dd HH:mm',
    rows: initialHourRows,
    scales: [{ type: 'day' }, { type: 'hour' }],
  },
  minute: {
    dateFormat: 'yyyy-MM-dd HH:mm',
    rows: initialMinuteRows,
    scales: [{ type: 'hour' }, { type: 'minute', step: 5 }],
  },
};

const scaleOptions: { label: string; value: ScaleGranularity }[] = [
  { label: '年', value: 'year' },
  { label: '月', value: 'month' },
  { label: '周', value: 'week' },
  { label: '日', value: 'day' },
  { label: '时', value: 'hour' },
  { label: '分', value: 'minute' },
];

const rows = ref(initialDayRows.map((row) => ({ ...row })));

const links: NonNullable<AsGanttProps['links']> = [
  {
    from: 'design',
    to: 'visual',
    type: AsGanttDependencyType.FinishToStart,
    lineColor: '#409eff',
  },
  {
    from: 'design',
    to: 'frontend',
    type: AsGanttDependencyType.FinishToStart,
  },
  {
    from: 'visual',
    to: 'frontend',
    type: AsGanttDependencyType.StartToStart,
    lineColor: '#52c41a',
  },
  {
    from: 'frontend',
    to: 'backend',
    type: AsGanttDependencyType.FinishToStart,
  },
  {
    from: 'backend',
    to: 'release',
    type: AsGanttDependencyType.FinishToFinish,
    lineColor: '#faad14',
  },
];

const allowMove = ref(true);
const allowResize = ref(true);
const allowCreateLink = ref(true);
const scaleGranularity = ref<ScaleGranularity>('day');
const activeScalePreset = computed(() => scalePresets[scaleGranularity.value]);

const logs = ref<LogItem[]>([]);
let logId = 0;

const padNumber = (value: number) => String(value).padStart(2, '0');

const formatTime = (date: Date) => {
  return `${padNumber(date.getHours())}:${padNumber(date.getMinutes())}:${padNumber(date.getSeconds())}`;
};

const formatDate = (date: Date) => {
  const datePart = `${date.getFullYear()}-${padNumber(date.getMonth() + 1)}-${padNumber(date.getDate())}`;
  if (scaleGranularity.value === 'hour' || scaleGranularity.value === 'minute') {
    return `${datePart} ${padNumber(date.getHours())}:${padNumber(date.getMinutes())}`;
  }
  return datePart;
};

const formatDateCell = ({ cellValue }: { cellValue: string }) => {
  return scaleGranularity.value === 'hour' || scaleGranularity.value === 'minute'
    ? cellValue.slice(5)
    : cellValue;
};

const addLog = (text: string) => {
  logs.value.unshift({
    id: ++logId,
    text,
    time: formatTime(new Date()),
  });
  if (logs.value.length > 40) {
    logs.value.length = 40;
  }
};

const clearLogs = () => {
  logs.value = [];
};

const reloadPage = () => {
  window.location.reload();
};

const dragTooltip = ref<DragTooltipData | null>(null);

const positionDragTooltip = (event: Event) => {
  if (!dragTooltip.value) {
    return;
  }
  const mouseEvent = event as MouseEvent;
  dragTooltip.value = {
    ...dragTooltip.value,
    x: Math.min(mouseEvent.clientX + 16, Math.max(16, window.innerWidth - 260)),
    y: Math.min(mouseEvent.clientY + 16, Math.max(16, window.innerHeight - 96)),
  };
};

const hideDragTooltip = () => {
  dragTooltip.value = null;
  window.removeEventListener('mousemove', positionDragTooltip);
  window.removeEventListener('mouseup', hideDragTooltip);
};

const getDragTooltipRange = (params: DragEventParams) => {
  const startDate = params.targetStartDate ?? params.startDate;
  const endDate = params.targetEndDate ?? params.endDate;
  return `${formatDate(startDate)} ~ ${formatDate(endDate)}`;
};

const showDragTooltip = (action: string, params: DragEventParams) => {
  hideDragTooltip();
  dragTooltip.value = {
    action,
    range: getDragTooltipRange(params),
    title: params.row.title,
    x: 0,
    y: 0,
  };
  positionDragTooltip(params.$event);
  window.addEventListener('mousemove', positionDragTooltip);
  window.addEventListener('mouseup', hideDragTooltip);
};

const updateDragTooltip = (params: DragEventParams) => {
  if (!dragTooltip.value) {
    return;
  }
  dragTooltip.value = {
    ...dragTooltip.value,
    range: getDragTooltipRange(params),
  };
};

const handleMoveStart = (params: DragEventParams) => {
  showDragTooltip('移动任务', params);
};

const handleMoveDrag = (params: DragEventParams) => {
  updateDragTooltip(params);
  positionDragTooltip(params.$event);
};

const handleMoveEnd = () => {
  hideDragTooltip();
};

const handleResizeStart = (params: DragEventParams) => {
  showDragTooltip(
    params.resizeType === 'start' ? '调整开始时间' : '调整结束时间',
    params,
  );
};

const handleResizeDrag = (params: DragEventParams) => {
  updateDragTooltip(params);
  positionDragTooltip(params.$event);
};

const handleResizeEnd = () => {
  hideDragTooltip();
};

onBeforeUnmount(hideDragTooltip);

const switchScale = (granularity: ScaleGranularity) => {
  if (scaleGranularity.value === granularity) {
    return;
  }
  scaleGranularity.value = granularity;
  rows.value = scalePresets[granularity].rows.map((row) => ({ ...row }));
  clearLogs();
  hideDragTooltip();
};

const handleLinkClick = (params: {
  linkItem?: { from?: string; to?: string };
}) => {
  addLog(`taskLinkClick 事件：${params.linkItem?.from} → ${params.linkItem?.to}`);
};

const handleLinkDblclick = (params: {
  linkItem?: { from?: string; to?: string };
}) => {
  addLog(`taskLinkDblclick 事件：${params.linkItem?.from} → ${params.linkItem?.to}`);
};

const ganttOptions = computed<AsGanttProps>(() => ({
  border: true,
  height: 560,
  rowConfig: {
    keyField: 'id',
  },
  taskConfig: {
    dateFormat: activeScalePreset.value.dateFormat,
    titleField: 'title',
    startField: 'start',
    endField: 'end',
    progressField: 'progress',
  },
  taskViewConfig: {
    scales: activeScalePreset.value.scales,
    tableStyle: {
      width: 500,
    },
    viewStyle: {
      border: 'inner',
    },
  },
  taskBarConfig: {
    moveable: allowMove.value,
    resizable: allowResize.value,
    linkCreatable: allowCreateLink.value,
    showProgress: true,
    showContent: true,
  },
  taskBarMoveConfig: {
    moveStartMethod(params) {
      addLog(`moveStartMethod：${params.row?.title ?? params.row?.id}`);
      return true;
    },
    moveEndMethod(params) {
      addLog(
        `moveEndMethod：${params.row?.title ?? params.row?.id} → ${formatDate(params.targetStartDate)} ~ ${formatDate(params.targetEndDate)}`,
      );
      return true;
    },
  },
  taskBarResizeConfig: {
    allowStart: true,
    allowEnd: true,
    resizeStartMethod(params) {
      addLog(
        `resizeStartMethod：${params.row?.title ?? params.row?.id}（${params.resizeType === 'start' ? '开始' : '结束'}）`,
      );
      return true;
    },
    resizeEndMethod(params) {
      addLog(
        `resizeEndMethod：${params.row?.title ?? params.row?.id}（${params.resizeType === 'start' ? '开始' : '结束'}）→ ${formatDate(params.targetStartDate)} ~ ${formatDate(params.targetEndDate)}`,
      );
      return true;
    },
  },
  taskLinkConfig: {
    enabled: true,
    isHover: true,
    isCurrent: true,
    isDblclickToRemove: true,
    createStartMethod(params) {
      addLog(
        `createStartMethod：${params.fromRow?.title ?? params.fromRow?.id}（${params.fromPoint}）`,
      );
      return true;
    },
    createEndMethod(params) {
      addLog(
        `createEndMethod：${params.fromRow?.title ?? params.fromRow?.id}（${params.fromPoint}）→ ${params.toRow?.title ?? params.toRow?.id}（${params.toPoint}）`,
      );
      return true;
    },
    beforeRemoveMethod(params) {
      addLog(
        `beforeRemoveMethod：${params.fromRow?.title ?? params.fromRow?.id} → ${params.toRow?.title ?? params.toRow?.id}`,
      );
      return true;
    },
    afterRemoveMethod(params) {
      addLog(
        `afterRemoveMethod：${params.fromRow?.title ?? params.fromRow?.id} → ${params.toRow?.title ?? params.toRow?.id}`,
      );
    },
  },
  columns: [
    { field: 'title', title: '任务名称', minWidth: 130 },
    { field: 'start', title: '开始时间', width: 110, formatter: formatDateCell },
    { field: 'end', title: '结束时间', width: 110, formatter: formatDateCell },
    { field: 'progress', title: '进度', width: 70 },
  ],
  links,
  data: rows.value,
}));
</script>

<template>
  <div class="gantt-advanced">
    <section class="gantt-advanced__intro">
      <h2>Gantt 高级交互 Demo</h2>
      <p>
        拖动任务条可移动；鼠标移入任务条后会显示左右缩放手柄和两端的连线拖点。拖拽连线拖点到另一个任务条的端点即可创建依赖线，双击依赖线可删除。
      </p>
      <p class="gantt-advanced__tip">
        示例数据为扁平任务，使用 <code>rowConfig.keyField = 'id'</code> 作为稳定行 ID，因此初始依赖线可以直接通过
        <code>from / to</code> 指定任务 ID。
      </p>
      <p class="gantt-advanced__tip">
        工具栏可按「年 / 月 / 周 / 日 / 时 / 分」六种刻度切换，每种刻度都有对应时间跨度的示例数据。拖动或缩放任务条时会显示目标时间
        tooltip，松手后才提交数据。
      </p>
    </section>

    <section class="gantt-advanced__toolbar">
      <div class="gantt-advanced__scale-switch" role="group" aria-label="时间刻度切换">
        <span>时间刻度：</span>
        <button
          v-for="option in scaleOptions"
          :key="option.value"
          type="button"
          class="gantt-advanced__scale-btn"
          :class="{ 'is--active': scaleGranularity === option.value }"
          @click="switchScale(option.value)"
        >
          {{ option.label }}
        </button>
      </div>
      <label>
        <input v-model="allowMove" type="checkbox" />
        允许移动任务条
      </label>
      <label>
        <input v-model="allowResize" type="checkbox" />
        允许缩放任务条
      </label>
      <label>
        <input v-model="allowCreateLink" type="checkbox" />
        允许拖拽创建依赖线
      </label>
      <button type="button" @click="clearLogs">清空日志</button>
      <button type="button" @click="reloadPage">重置演示数据</button>
    </section>

    <Gantt
      v-bind="ganttOptions"
      @task-move-start="handleMoveStart"
      @task-move-drag="handleMoveDrag"
      @task-move-end="handleMoveEnd"
      @task-resize-start="handleResizeStart"
      @task-resize-drag="handleResizeDrag"
      @task-resize-end="handleResizeEnd"
      @task-link-click="handleLinkClick"
      @task-link-dblclick="handleLinkDblclick"
    />

    <div
      v-if="dragTooltip"
      class="gantt-advanced__drag-tooltip"
      role="tooltip"
      :style="{
        left: `${dragTooltip.x}px`,
        top: `${dragTooltip.y}px`,
      }"
    >
      <strong>{{ dragTooltip.title }}</strong>
      <span>{{ dragTooltip.action }}</span>
      <p>{{ dragTooltip.range }}</p>
      <em>松开鼠标提交</em>
    </div>

    <section class="gantt-advanced__log">
      <header>
        <h3>回调 / 事件日志</h3>
        <span>最新在上，保留最近 40 条</span>
      </header>
      <ul v-if="logs.length > 0">
        <li v-for="item in logs" :key="item.id">
          <span>{{ item.time }}</span>
          <code>{{ item.text }}</code>
        </li>
      </ul>
      <p v-else>暂无日志。试试拖动任务条、缩放任务条边缘、拖拽任务条端点，或双击依赖线。</p>
    </section>
  </div>
</template>

<style scoped>
.gantt-advanced {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.gantt-advanced__intro {
  padding: 12px 16px;
  background: #f6f8fb;
  border: 1px solid #e4e9f1;
  border-radius: 8px;
}

.gantt-advanced__intro h2 {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 600;
}

.gantt-advanced__intro p {
  margin: 0;
  color: #333;
  line-height: 1.7;
}

.gantt-advanced__tip {
  margin-top: 4px !important;
  color: #666 !important;
  font-size: 13px;
}

.gantt-advanced__intro code {
  padding: 1px 4px;
  background: #eaf0f9;
  border-radius: 3px;
  color: #35618a;
  font-size: 12px;
}

.gantt-advanced__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 18px;
  padding: 10px 16px;
  background: #fff;
  border: 1px solid #e4e9f1;
  border-radius: 8px;
}

.gantt-advanced__toolbar label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #444;
  cursor: pointer;
  user-select: none;
}

.gantt-advanced__toolbar input {
  margin: 0;
}

/* Gantt 源码暂未消费 tableStyle.width，这里给演示页的表格区一个固定宽度。 */
.gantt-advanced :deep(.as-gantt--gantt-container.show--left.show--right > .as-gantt--table-wrapper) {
  width: 500px;
}

.gantt-advanced__scale-switch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #444;
}

.gantt-advanced__scale-switch > span {
  color: #666;
  font-size: 13px;
}

.gantt-advanced__toolbar .gantt-advanced__scale-btn {
  padding: 4px 12px;
  border-radius: 4px;
}

.gantt-advanced__toolbar .gantt-advanced__scale-btn.is--active {
  background: #409eff;
  border-color: #409eff;
  color: #fff;
}

.gantt-advanced__toolbar .gantt-advanced__scale-btn.is--active:hover {
  color: #fff;
}

.gantt-advanced__toolbar button {
  padding: 5px 12px;
  background: #fff;
  border: 1px solid #ccd4e0;
  border-radius: 4px;
  color: #364453;
  cursor: pointer;
}

.gantt-advanced__toolbar button:hover {
  border-color: #409eff;
  color: #409eff;
}

.gantt-advanced__drag-tooltip {
  position: fixed;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 180px;
  max-width: 260px;
  padding: 8px 10px;
  border: 1px solid rgb(255 255 255 / 12%);
  border-radius: 6px;
  background: rgb(29 41 57 / 94%);
  box-shadow: 0 6px 18px rgb(20 32 48 / 24%);
  color: #fff;
  font-size: 12px;
  line-height: 1.5;
  pointer-events: none;
}

.gantt-advanced__drag-tooltip strong {
  font-size: 13px;
}

.gantt-advanced__drag-tooltip span {
  color: #9ec5ff;
}

.gantt-advanced__drag-tooltip p {
  margin: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-weight: 600;
}

.gantt-advanced__drag-tooltip em {
  color: #b9c6d5;
  font-size: 11px;
  font-style: normal;
}

.gantt-advanced__log {
  padding: 12px 16px;
  background: #fff;
  border: 1px solid #e4e9f1;
  border-radius: 8px;
}

.gantt-advanced__log header {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 8px;
}

.gantt-advanced__log h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.gantt-advanced__log header span {
  color: #888;
  font-size: 12px;
}

.gantt-advanced__log ul {
  max-height: 190px;
  margin: 0;
  padding: 0;
  overflow: auto;
  list-style: none;
}

.gantt-advanced__log li {
  display: flex;
  gap: 12px;
  padding: 5px 0;
  border-bottom: 1px dashed #eef1f5;
  font-size: 12px;
}

.gantt-advanced__log li span {
  flex: none;
  color: #999;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.gantt-advanced__log li code {
  color: #38556f;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  word-break: break-all;
}

.gantt-advanced__log p {
  margin: 0;
  color: #999;
  font-size: 12px;
}
</style>

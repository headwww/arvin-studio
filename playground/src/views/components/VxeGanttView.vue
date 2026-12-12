<script lang="ts" setup>
/**
 * @file VxeGantt 甘特图示例，演示任务条、起止时间与进度的基础用法
 */
import type { VxeGanttProps } from 'vxe-gantt';

import { reactive } from 'vue';

/**
 * 甘特图行数据类型
 * @interface
 */
interface RowVO {
  /** 结束时间，格式为 `yyyy-MM-dd` */
  end: string;
  /** 任务唯一标识 */
  id: number;
  /** 任务名称，展示在左侧表格中 */
  name: string;
  /** 任务进度百分比，取值 0~100 */
  progress: number;
  /** 开始时间，格式为 `yyyy-MM-dd` */
  start: string;
}

/** 甘特图配置，用 `reactive` 包裹后拖拽、缩放等交互会同步回数据源 */
const ganttOptions = reactive<VxeGanttProps<RowVO>>({
  border: true,
  height: 200,
  columns: [
    { field: 'name', title: '任务名称', minWidth: 200 },
    { field: 'start', title: '开始时间', width: 100 },
    { field: 'end', title: '结束时间', width: 100 },
  ],
  data: [
    {
      id: 10_001,
      name: '任务R790',
      start: '2024-03-01',
      end: '2024-03-04',
      progress: 3,
    },
    {
      id: 10_002,
      name: '任务C30456572349',
      start: '2024-03-03',
      end: '2024-03-08',
      progress: 10,
    },
    {
      id: 10_003,
      name: '任务E563',
      start: '2024-03-03',
      end: '2024-03-11',
      progress: 90,
    },
    {
      id: 10_004,
      name: '任务P687',
      start: '2024-03-05',
      end: '2024-03-11',
      progress: 15,
    },
    {
      id: 10_005,
      name: '任务L8412430903',
      start: '2024-03-08',
      end: '2024-03-15',
      progress: 100,
    },
    {
      id: 10_006,
      name: '任务B567',
      start: '2024-03-10',
      end: '2024-03-21',
      progress: 5,
    },
    {
      id: 10_007,
      name: '任务V513802134450',
      start: '2024-03-15',
      end: '2024-03-24',
      progress: 70,
    },
    {
      id: 10_008,
      name: '任务G110',
      start: '2024-03-20',
      end: '2024-03-29',
      progress: 50,
    },
    {
      id: 10_009,
      name: '任务I802',
      start: '2024-03-19',
      end: '2024-03-20',
      progress: 5,
    },
    {
      id: 10_010,
      name: '任务K778',
      start: '2024-03-12',
      end: '2024-03-20',
      progress: 10,
    },
  ],
});
</script>

<template>
  <div>
    <vxe-gantt v-bind="ganttOptions" />
  </div>
</template>

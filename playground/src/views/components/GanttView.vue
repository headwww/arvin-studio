<script lang="ts" setup>
import type { AsGanttDefines, AsGanttProps } from '@arvin-studio/ui';

import { reactive } from 'vue';

import { AsGanttTaskType, Gantt } from '@arvin-studio/ui';
interface RowVO {
  actualEndDate: string;
  actualProgress: number;
  actualStartDate: string;
  hasChild?: boolean;
  id: number;
  parentId: null | number;
  planEndDate: string;
  planProgress: number;
  planStartDate: string;
  title: string;
}

interface MultiRowVO extends RowVO {
  end: string;
  flag?: 1 | 2 | 3;
  newId: string;
  newParentId: null | string;
  newTitle: null | string;
  progress: number;
  start: string;
  type?: string;
}

const pagerConfig = reactive<NonNullable<AsGanttProps['pagerConfig']>>({
  showQuickJumper: true,
  current: 1,
  pageSize: 10,
  total: 0,
  showPrevNextJumpers: true,
  align: 'end',
});

const ganttOptions = reactive<AsGanttProps>({
  border: true,
  height: 800,
  columnConfig: {
    resizable: true,
  },
  treeConfig: {
    transform: true, // 自动将列表转为树结构
    rowField: 'newId', // 自定义树节点关联的主键
    parentField: 'newParentId', // 自定义树节点关联的父节点的字段名
    showIcon: true, // 是否显示展开按钮
  },
  taskConfig: {
    titleField: 'newTitle',
    startField: 'start',
    endField: 'end',
    progressField: 'progress',
    typeField: 'type',
  },
  taskBarSubviewConfig: {
    showOverview: true,
    // 自定义子任务视图任务条的样式，该参数只作用于父级行内子视图
    barStyle({ row }) {
      if (row.flag === 1) {
        return {
          style: {
            top: '-12px', // 偏移位置，计划于实际不重叠
          },
        };
      }
      if (row.flag === 2) {
        return {
          style: {
            top: '12px', // 偏移位置，计划于实际不重叠
          },
        };
      }
    },
  },
  taskBarConfig: {
    showProgress: true,
    showContent: true,
    barStyle({ row }) {
      return {
        round: true,
        bgColor: row.flag === 1 ? '#40d9ef' : row.flag === 2 ? '#31d231' : '',
        completedBgColor:
          row.flag === 1 ? '#409eff' : row.flag === 2 ? '#14ae14' : '',
      };
    },
  },
  taskViewConfig: {
    tableStyle: {
      width: 400,
    },
    viewStyle: {
      border: 'inner',
    },
  },
  pagerConfig,
  columns: [
    { field: 'newTitle', title: '任务名称', minWidth: 160, treeNode: true },
    { field: 'planStartDate', title: '计划开始日期', width: 140 },
    { field: 'planEndDate', title: '实际 结束日期', width: 140 },
    { field: 'actualStartDate', title: '计划开始日期', width: 140 },
    { field: 'actualEndDate', title: '实际结束日期', width: 140 },
  ],
  data: [],
});

// 将实际和计划一分二
const handleMultiTask = (list: RowVO[]) => {
  const multiRest: MultiRowVO[] = [];
  list.forEach((item) => {
    if (item.hasChild) {
      const groupRow: MultiRowVO = {
        ...item,
        newTitle: `${item.title}`,
        flag: 3,
        newId: `g${item.id}`,
        newParentId: item.parentId ? `g${item.parentId}` : null,
        start: '',
        end: '',
        progress: 0,
        type: AsGanttTaskType.Subview,
      };
      multiRest.push(groupRow);
    } else {
      // 计划
      const planRow: MultiRowVO = {
        ...item,
        newTitle: `计划：${item.title}`,
        flag: 1,
        newId: `p${item.id}`,
        newParentId: item.parentId ? `g${item.parentId}` : null,
        start: item.planStartDate,
        end: item.planEndDate,
        progress: item.planProgress,
      };
      // 实际
      const actualRow: MultiRowVO = {
        ...item,
        newTitle: `实际：${item.title}`,
        flag: 2,
        newId: `a${item.id}`,
        newParentId: item.parentId ? `g${item.parentId}` : null,
        start: item.actualStartDate,
        end: item.actualEndDate,
        progress: item.actualProgress,
      };
      multiRest.push(planRow, actualRow);
    }
  });
  return multiRest;
};

let allList: MultiRowVO[] = [];

// 前端分页：按当前页和每页条数截取数据
const loadPage = () => {
  const current = pagerConfig.current ?? 1;
  const pageSize = pagerConfig.pageSize ?? 10;
  const start = (current - 1) * pageSize;
  ganttOptions.data = allList.slice(start, start + pageSize);
};

const handlePageChange = ({
  current,
  pageSize,
}: AsGanttDefines.PageChangeEventParams) => {
  pagerConfig.current = current;
  pagerConfig.pageSize = pageSize;
  loadPage();
};

const loadList = () => {
  const list: RowVO[] = [
    {
      id: 10_001,
      parentId: null,
      title: '任务1',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_005,
      parentId: 10_001,
      title: '任务5',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_013,
      parentId: 10_005,
      title: '任务13',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_029,
      parentId: 10_013,
      title: '任务29',
      planStartDate: '2024-03-04',
      planEndDate: '2024-03-06',
      actualStartDate: '2024-03-03',
      actualEndDate: '2024-03-06',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_030,
      parentId: 10_013,
      title: '任务30',
      planStartDate: '2024-03-09',
      planEndDate: '2024-03-11',
      actualStartDate: '2024-03-10',
      actualEndDate: '2024-03-12',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_014,
      parentId: 10_005,
      title: '任务14',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_031,
      parentId: 10_014,
      title: '任务31',
      planStartDate: '2024-03-02',
      planEndDate: '2024-03-04',
      actualStartDate: '2024-03-01',
      actualEndDate: '2024-03-03',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_032,
      parentId: 10_014,
      title: '任务32',
      planStartDate: '2024-03-07',
      planEndDate: '2024-03-08',
      actualStartDate: '2024-03-08',
      actualEndDate: '2024-03-09',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_006,
      parentId: 10_001,
      title: '任务6',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_015,
      parentId: 10_006,
      title: '任务15',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_033,
      parentId: 10_015,
      title: '任务33',
      planStartDate: '2024-03-05',
      planEndDate: '2024-03-07',
      actualStartDate: '2024-03-06',
      actualEndDate: '2024-03-08',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_034,
      parentId: 10_015,
      title: '任务34',
      planStartDate: '2024-03-12',
      planEndDate: '2024-03-13',
      actualStartDate: '2024-03-11',
      actualEndDate: '2024-03-14',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_016,
      parentId: 10_006,
      title: '任务16',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_035,
      parentId: 10_016,
      title: '任务35',
      planStartDate: '2024-03-08',
      planEndDate: '2024-03-10',
      actualStartDate: '2024-03-07',
      actualEndDate: '2024-03-09',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_036,
      parentId: 10_016,
      title: '任务36',
      planStartDate: '2024-03-14',
      planEndDate: '2024-03-16',
      actualStartDate: '2024-03-15',
      actualEndDate: '2024-03-17',
      planProgress: 90,
      actualProgress: 80,
    },

    {
      id: 10_002,
      parentId: null,
      title: '任务2',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_007,
      parentId: 10_002,
      title: '任务7',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_017,
      parentId: 10_007,
      title: '任务17',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_037,
      parentId: 10_017,
      title: '任务37',
      planStartDate: '2024-03-03',
      planEndDate: '2024-03-05',
      actualStartDate: '2024-03-04',
      actualEndDate: '2024-03-06',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_038,
      parentId: 10_017,
      title: '任务38',
      planStartDate: '2024-03-10',
      planEndDate: '2024-03-12',
      actualStartDate: '2024-03-09',
      actualEndDate: '2024-03-11',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_018,
      parentId: 10_007,
      title: '任务18',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_039,
      parentId: 10_018,
      title: '任务39',
      planStartDate: '2024-03-06',
      planEndDate: '2024-03-08',
      actualStartDate: '2024-03-05',
      actualEndDate: '2024-03-07',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_040,
      parentId: 10_018,
      title: '任务40',
      planStartDate: '2024-03-13',
      planEndDate: '2024-03-15',
      actualStartDate: '2024-03-14',
      actualEndDate: '2024-03-16',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_008,
      parentId: 10_002,
      title: '任务8',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_019,
      parentId: 10_008,
      title: '任务19',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_041,
      parentId: 10_019,
      title: '任务41',
      planStartDate: '2024-03-01',
      planEndDate: '2024-03-03',
      actualStartDate: '2024-03-02',
      actualEndDate: '2024-03-04',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_042,
      parentId: 10_019,
      title: '任务42',
      planStartDate: '2024-03-08',
      planEndDate: '2024-03-09',
      actualStartDate: '2024-03-07',
      actualEndDate: '2024-03-10',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_020,
      parentId: 10_008,
      title: '任务20',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_043,
      parentId: 10_020,
      title: '任务43',
      planStartDate: '2024-03-11',
      planEndDate: '2024-03-13',
      actualStartDate: '2024-03-12',
      actualEndDate: '2024-03-14',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_044,
      parentId: 10_020,
      title: '任务44',
      planStartDate: '2024-03-16',
      planEndDate: '2024-03-18',
      actualStartDate: '2024-03-15',
      actualEndDate: '2024-03-17',
      planProgress: 90,
      actualProgress: 80,
    },

    {
      id: 10_003,
      parentId: null,
      title: '任务3',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_009,
      parentId: 10_003,
      title: '任务9',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_021,
      parentId: 10_009,
      title: '任务21',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_045,
      parentId: 10_021,
      title: '任务45',
      planStartDate: '2024-03-02',
      planEndDate: '2024-03-04',
      actualStartDate: '2024-03-03',
      actualEndDate: '2024-03-05',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_046,
      parentId: 10_021,
      title: '任务46',
      planStartDate: '2024-03-09',
      planEndDate: '2024-03-10',
      actualStartDate: '2024-03-08',
      actualEndDate: '2024-03-11',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_022,
      parentId: 10_009,
      title: '任务22',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_047,
      parentId: 10_022,
      title: '任务47',
      planStartDate: '2024-03-07',
      planEndDate: '2024-03-09',
      actualStartDate: '2024-03-06',
      actualEndDate: '2024-03-08',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_048,
      parentId: 10_022,
      title: '任务48',
      planStartDate: '2024-03-15',
      planEndDate: '2024-03-17',
      actualStartDate: '2024-03-16',
      actualEndDate: '2024-03-18',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_010,
      parentId: 10_003,
      title: '任务10',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_023,
      parentId: 10_010,
      title: '任务23',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_049,
      parentId: 10_023,
      title: '任务49',
      planStartDate: '2024-03-25',
      planEndDate: '2024-03-27',
      actualStartDate: '2024-03-24',
      actualEndDate: '2024-03-27',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_050,
      parentId: 10_023,
      title: '任务50',
      planStartDate: '2024-04-01',
      planEndDate: '2024-04-03',
      actualStartDate: '2024-04-02',
      actualEndDate: '2024-04-04',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_024,
      parentId: 10_010,
      title: '任务24',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_051,
      parentId: 10_024,
      title: '任务51',
      planStartDate: '2024-03-28',
      planEndDate: '2024-03-30',
      actualStartDate: '2024-03-29',
      actualEndDate: '2024-03-31',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_052,
      parentId: 10_024,
      title: '任务52',
      planStartDate: '2024-04-05',
      planEndDate: '2024-04-07',
      actualStartDate: '2024-04-04',
      actualEndDate: '2024-04-06',
      planProgress: 90,
      actualProgress: 80,
    },

    {
      id: 10_004,
      parentId: null,
      title: '任务4',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_011,
      parentId: 10_004,
      title: '任务11',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_025,
      parentId: 10_011,
      title: '任务25',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_053,
      parentId: 10_025,
      title: '任务53',
      planStartDate: '2024-03-22',
      planEndDate: '2024-03-24',
      actualStartDate: '2024-03-23',
      actualEndDate: '2024-03-25',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_054,
      parentId: 10_025,
      title: '任务54',
      planStartDate: '2024-03-29',
      planEndDate: '2024-03-31',
      actualStartDate: '2024-03-28',
      actualEndDate: '2024-03-30',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_026,
      parentId: 10_011,
      title: '任务26',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_055,
      parentId: 10_026,
      title: '任务55',
      planStartDate: '2024-04-02',
      planEndDate: '2024-04-04',
      actualStartDate: '2024-04-03',
      actualEndDate: '2024-04-05',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_056,
      parentId: 10_026,
      title: '任务56',
      planStartDate: '2024-04-08',
      planEndDate: '2024-04-10',
      actualStartDate: '2024-04-07',
      actualEndDate: '2024-04-09',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_012,
      parentId: 10_004,
      title: '任务12',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_027,
      parentId: 10_012,
      title: '任务27',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_057,
      parentId: 10_027,
      title: '任务57',
      planStartDate: '2024-03-26',
      planEndDate: '2024-03-28',
      actualStartDate: '2024-03-25',
      actualEndDate: '2024-03-27',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_058,
      parentId: 10_027,
      title: '任务58',
      planStartDate: '2024-04-03',
      planEndDate: '2024-04-05',
      actualStartDate: '2024-04-04',
      actualEndDate: '2024-04-06',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_028,
      parentId: 10_012,
      title: '任务28',
      planStartDate: '',
      planEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      planProgress: 90,
      actualProgress: 80,
      hasChild: true,
    },
    {
      id: 10_059,
      parentId: 10_028,
      title: '任务59',
      planStartDate: '2024-03-30',
      planEndDate: '2024-04-01',
      actualStartDate: '2024-03-31',
      actualEndDate: '2024-04-02',
      planProgress: 90,
      actualProgress: 80,
    },
    {
      id: 10_060,
      parentId: 10_028,
      title: '任务60',
      planStartDate: '2024-04-09',
      planEndDate: '2024-04-11',
      actualStartDate: '2024-04-10',
      actualEndDate: '2024-04-12',
      planProgress: 90,
      actualProgress: 80,
    },
  ];
  allList = handleMultiTask(list);
  pagerConfig.total = allList.length;
  loadPage();
};

loadList();
</script>

<template>
  <div>
    <Gantt v-bind="ganttOptions" @page-change="handlePageChange" />
  </div>
</template>

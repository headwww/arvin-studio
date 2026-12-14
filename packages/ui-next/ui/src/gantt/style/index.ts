import type { GanttToken } from './interface';

import { genStyleHooks, mergeToken } from '../../theme/internal';
import { genBodyStyle } from './gantt';
import { genChartStyle } from './gantt-chart';
import { prepareComponentToken } from './prepare';
import {
  genSizeBaseTableStyle,
  genSizeLargeTableStyle,
  genSizeSmallTableStyle,
} from './size';

export default genStyleHooks(
  'Gantt',
  (token) => {
    const tableToken = mergeToken<GanttToken>(token, {});
    return [
      // 尺寸
      genSizeBaseTableStyle(tableToken),
      genSizeLargeTableStyle(tableToken),
      genSizeSmallTableStyle(tableToken),
      genBodyStyle(tableToken),
      // 任务条图表
      genChartStyle(tableToken),
    ];
  },
  prepareComponentToken,
  {
    resetStyle: false,
    unitless: {},
  },
);

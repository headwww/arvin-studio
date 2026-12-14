import type { FullToken } from '../../theme/interface';

export interface ComponentToken {
  /** 边框颜色 */
  borderColor: string;
  /** 边框宽度 */
  borderWidth: number;
  /** 校验错误色 */
  cellValidateErrorColor: string;
  /** 表格内容字体大小 */
  contentFontSize: number;
  /**  大号表格内容字体大小*/
  contentFontSizeLG: number;
  /** 小号表格内容字体大小 */
  contentFontSizeSM: number;
  /** 分割条按钮左侧偏移 */
  currentSplitBarActionBtnOffsetLeft: string;
  /** 任务视图单元格默认宽度 */
  defaultCellWidth: string;
  /** 表尾底色 */
  footerBackgroundColor: string;
  /** 表头底色 */
  headerBackgroundColor: string;
  /** 组件底色 */
  layoutBackgroundColor: string;
  /** 加载遮罩底色（与 Table 一致：容器底色 60%） */
  loadingBackgroundColor: string;
  /** 主色 */
  primaryColor: string;
  /** 拖拽分隔线颜色 */
  resizableLineColor: string;
  /** 单选/多选行底色 */
  rowCheckedBackgroundColor: string;
  /** 当前行底色 */
  rowCurrentBackgroundColor: string;
  /** 悬停行底色 */
  rowHoverBackgroundColor: string;
  /** 悬停单选/多选行底色 */
  rowHoverCheckedBackgroundColor: string;
  /** 悬停当前行底色 */
  rowHoverCurrentBackgroundColor: string;
  /** 悬停单选行底色 */
  rowHoverRadioCheckedBackgroundColor: string;
  /** 悬停斑马行底色 */
  rowHoverStripedBackgroundColor: string;
  /** 单选行底色 */
  rowRadioCheckedBackgroundColor: string;
  /** 斑马行底色 */
  rowStripedBackgroundColor: string;
  /** 虚拟滚动条高度 */
  scrollbarHeight: number;
  /** 虚拟滚动条宽度 */
  scrollbarWidth: number;
  /** 分割条按钮高度 */
  splitBarActionBtnHeight: string;
  /** 分割条按钮宽度 */
  splitBarActionBtnWidth: string;
  /** 分割条底色 */
  splitBarBackgroundColor: string;
  /** 分割条悬停底色 */
  splitBarHoverBackgroundColor: string;
  /** 分割条宽度 */
  splitBarWidth: number;
  /** 左侧表格区域默认宽度 */
  tableDefaultWidth: string;
  /** 关键路径任务条描边色 */
  viewBarCriticalPathLineColor: string;
  /** 任务视图单元格默认高度 */
  viewCellHeight: number;
  /** 任务视图图表条高度 */
  viewChartBarHeight: string;
  /** 任务条底色 */
  viewTaskBarBackgroundColor: string;
  /** 任务条圆角 */
  viewTaskBarBorderRadius: string;
  /** 任务条已完成部分底色 */
  viewTaskBarCompletedBackgroundColor: string;
  /** 任务条总览底色 */
  viewTaskBarOverviewBackgroundColor: string;
  /** 任务条描边宽度 */
  viewTaskLineWidth: number;
}

export interface GanttToken extends FullToken<'Gantt'> {}

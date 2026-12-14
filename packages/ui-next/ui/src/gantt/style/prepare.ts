import type { ComponentToken as TableComponentToken } from '../../table/style/interface';
import type { AliasToken, GetDefaultToken } from '../../theme/interface';

import { FastColor } from '@arvin-studio/headless';

import { prepareComponentToken as prepareTableComponentToken } from '../../table/style/prepare';

/**
 * Table 的 prepare 导出类型是「token 对象 | 函数」，但 Table 实现里恒为函数，
 * 这里收窄成可调用签名，方便甘特图直接复用它算出来的默认 token。
 */
const genTableToken = prepareTableComponentToken as (
  token: AliasToken & Partial<TableComponentToken>,
) => TableComponentToken;

export const prepareComponentToken: GetDefaultToken<'Gantt'> = (token) => {
  const contentFontSize = token.contentFontSize ?? token.fontSize;
  const contentFontSizeSM = token.contentFontSizeSM ?? token.fontSizeSM;
  const contentFontSizeLG = token.contentFontSizeLG ?? token.fontSizeLG;

  // 甘特图左侧内嵌的就是 Table，两者拼在一起时边框、表头、行状态色必须一致，
  // 所以这里直接取 Table 的默认 token（以 Table 为主），不另写一套取色公式；
  // 再叠一层用户对 Table 的组件级覆盖，改 Table 主题时甘特图跟着变。
  const tableToken = { ...genTableToken(token) };
  const tableOverrides = (
    token as AliasToken & { Table?: Partial<TableComponentToken> }
  ).Table;
  if (tableOverrides) {
    Object.assign(tableToken, tableOverrides);
  }

  return {
    // 内容字体
    contentFontSize,
    contentFontSizeSM,
    contentFontSizeLG,
    // 左右分栏
    tableDefaultWidth: '30%',
    splitBarWidth: 2,
    splitBarActionBtnWidth: '1.2em',
    splitBarActionBtnHeight: '2.4em',
    // 分割条是 Table 与任务视图的接缝，颜色跟 Table 边框走
    splitBarBackgroundColor: tableToken.borderColor,
    splitBarHoverBackgroundColor: tableToken.primaryColor,
    currentSplitBarActionBtnOffsetLeft: '0px',
    // 与 Table 列宽拖拽辅助线同色（Table 用 primaryColor 画虚线/数字气泡）
    resizableLineColor: tableToken.primaryColor,
    // 任务视图
    defaultCellWidth: '2.6em',
    viewCellHeight: Math.ceil(
      (token.fontSize ?? 14) * (token.lineHeight ?? 1.5),
    ),
    // 任务条：vxe 取「主色浅调 / 主色 / 禁用色 / 错误色加深」，这里全部走别名 token
    viewChartBarHeight: '1.6em',
    viewTaskBarBorderRadius: 'calc(1.6em / 2)',
    viewTaskBarBackgroundColor: token.colorPrimaryBorder,
    viewTaskBarCompletedBackgroundColor: tableToken.primaryColor,
    viewTaskBarOverviewBackgroundColor: token.colorTextDisabled,
    viewBarCriticalPathLineColor: token.colorErrorActive,
    viewTaskLineWidth: 2,
    // 滚动条与 Table 一致，左右两侧滚动条高度/宽度才对得齐
    scrollbarWidth: tableToken.scrollbarWidth,
    scrollbarHeight: tableToken.scrollbarHeight,
    // 底色
    headerBackgroundColor: tableToken.headerBackgroundColor,
    footerBackgroundColor: tableToken.footerBackgroundColor,
    layoutBackgroundColor: tableToken.layoutBackgroundColor,
    // 与 Table 加载遮罩一致：容器底色 + 60% 不透明度
    loadingBackgroundColor: new FastColor(tableToken.layoutBackgroundColor)
      .setA(0.6)
      .toRgbString(),
    // 行高亮，与 Table 的斑马线/当前行/选中行/hover 完全同色
    rowStripedBackgroundColor: tableToken.stripedBackgroundColor,
    rowRadioCheckedBackgroundColor: tableToken.rowRadioCheckedBackgroundColor,
    rowCheckedBackgroundColor: tableToken.rowCheckboxCheckedBackgroundColor,
    rowCurrentBackgroundColor: tableToken.rowCurrentBackgroundColor,
    rowHoverBackgroundColor: tableToken.rowHoverBackgroundColor,
    rowHoverStripedBackgroundColor: tableToken.rowHoverStripedBackgroundColor,
    rowHoverRadioCheckedBackgroundColor:
      tableToken.rowHoverRadioCheckedBackgroundColor,
    rowHoverCheckedBackgroundColor:
      tableToken.rowHoverCheckboxCheckedBackgroundColor,
    rowHoverCurrentBackgroundColor: tableToken.rowHoverCurrentBackgroundColor,
    // 校验
    cellValidateErrorColor: tableToken.cellValidateErrorColor,
    // 边框与主色
    borderColor: tableToken.borderColor,
    borderWidth: tableToken.borderWidth,
    primaryColor: tableToken.primaryColor,
  };
};

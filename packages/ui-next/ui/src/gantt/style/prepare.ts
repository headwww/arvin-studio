import type { GetDefaultToken } from '../../theme/internal';

export const prepareComponentToken: GetDefaultToken<'Gantt'> = (token) => {
  const contentFontSize = token.contentFontSize ?? token.fontSize;
  const contentFontSizeSM = token.contentFontSizeSM ?? token.fontSizeSM;
  const contentFontSizeLG = token.contentFontSizeLG ?? token.fontSizeLG;

  const { colorPrimary } = token;

  return {
    // 内容字体
    contentFontSize,
    contentFontSizeSM,
    contentFontSizeLG,
    // 左右分栏
    tableDefaultWidth: '30%',
    splitBarWidth: 3,
    splitBarActionBtnWidth: '1.2em',
    splitBarActionBtnHeight: '2.4em',
    splitBarBackgroundColor: token.colorBorderSecondary!,
    splitBarHoverBackgroundColor: token.colorPrimary!,
    currentSplitBarActionBtnOffsetLeft: '0px',
    resizableLineColor: colorPrimary,
    // 任务视图
    defaultCellWidth: '2.6em',
    viewCellHeight: Math.ceil(
      (token.fontSize ?? 14) * (token.lineHeight ?? 1.5),
    ),
    scrollbarWidth: 18,
    scrollbarHeight: 18,
    // 底色
    headerBackgroundColor: token.colorFillAlter!,
    footerBackgroundColor: token.colorBgContainer!,
    loadingBackgroundColor: token.colorBgMask!,
    layoutBackgroundColor: token.colorBgContainer!,
    // 行高亮
    rowStripedBackgroundColor: token.colorFillAlter!,
    rowRadioCheckedBackgroundColor: token.colorPrimaryBg!,
    rowCheckedBackgroundColor: token.colorPrimaryBg!,
    rowCurrentBackgroundColor: token.colorPrimaryBg!,
    rowHoverBackgroundColor: token.colorFillSecondary!,
    rowHoverStripedBackgroundColor: token.colorFillSecondary!,
    rowHoverRadioCheckedBackgroundColor: token.colorPrimaryBgHover!,
    rowHoverCheckedBackgroundColor: token.colorPrimaryBgHover!,
    rowHoverCurrentBackgroundColor: token.colorPrimaryBgHover!,
    // 校验
    cellValidateErrorColor: token.colorError!,
    // 边框与主色
    borderColor: token.colorBorder!,
    borderWidth: 1,
    inputBorderColor: token.colorBorder!,
    primaryColor: token.colorPrimary!,
  };
};

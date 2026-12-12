import type { CSSInterpolation } from '@arvin-studio/cssinjs';

import type { GenerateStyle } from '../../theme/internal';
import type { GanttToken } from './interface';

import { mergeToken } from '@arvin-studio/cssinjs';

function genFontSizeStyle(token: GanttToken, prefixCls = ''): CSSInterpolation {
  const { fontSize } = token;
  return [
    {
      [prefixCls]: {
        fontSize,
      },
    },
  ];
}

export const genSizeBaseTableStyle: GenerateStyle<GanttToken> = (token) => {
  const GanttToken = mergeToken<GanttToken>(token, {
    fontSize: token.contentFontSize,
  });
  return genFontSizeStyle(GanttToken, `${token.componentCls}-medium`);
};

export const genSizeSmallTableStyle: GenerateStyle<GanttToken> = (token) => {
  const GanttToken = mergeToken<GanttToken>(token, {
    fontSize: token.contentFontSizeSM,
  });
  return genFontSizeStyle(GanttToken, `${token.componentCls}-small`);
};

export const genSizeLargeTableStyle: GenerateStyle<GanttToken> = (token) => {
  const GanttToken = mergeToken<GanttToken>(token, {
    fontSize: token.contentFontSizeLG,
  });
  return genFontSizeStyle(GanttToken, `${token.componentCls}-large`);
};

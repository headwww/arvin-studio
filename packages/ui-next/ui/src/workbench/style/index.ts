import type { CSSObject } from '@arvin-studio/cssinjs';

import type {
  FullToken,
  GenerateStyle,
  GetDefaultToken,
} from '../../theme/internal';

import { resetComponent } from '../../style';
import { genStyleHooks } from '../../theme/internal';

export interface ComponentToken {
  /**
   * @desc 底部状态栏高度
   * @descEN Height of the bottom area
   */
  bottomAreaHeight: number;
  /**
   * @desc 光晕模糊半径
   * @descEN Blur radius of the glow
   */
  glowBlur: number;
  /**
   * @desc 光晕高度
   * @descEN Height of the glow
   */
  glowHeight: number;
  /**
   * @desc 光晕左侧偏移
   * @descEN Left offset of the glow
   */
  glowLeft: number | string;
  /**
   * @desc 光晕基础透明度
   * @descEN Base opacity of the glow
   */
  glowOpacity: number;
  /**
   * @desc 光晕顶部偏移
   * @descEN Top offset of the glow
   */
  glowTop: number;
  /**
   * @desc 光晕宽度
   * @descEN Width of the glow
   */
  glowWidth: number;
  /**
   * @desc 面板标题栏高度
   * @descEN Height of the panel header
   */
  headerHeight: number;
  /**
   * @desc 面板标题字号
   * @descEN Font size of the panel title
   */
  panelTitleFontSize: number;
  /**
   * @desc 拖拽手柄尺寸
   * @descEN Size of the resize handle
   */
  resizeHandleSize: number;
  /**
   * @desc 侧边条最小宽度
   * @descEN Minimum width of the stripe
   */
  stripeMinWidth: number;
  /**
   * @desc 顶部区域高度
   * @descEN Height of the top area
   */
  topAreaHeight: number;
  /**
   * @desc 浮动面板层级
   * @descEN Z-index of the undocked panels
   */
  undockedZIndex: number;
}

interface WorkbenchToken extends FullToken<'Workbench'> {}

const genWorkbenchStyle: GenerateStyle<WorkbenchToken, CSSObject> = (token) => {
  const {
    componentCls,
    asCls,
    colorBgLayout,
    colorBgContainer,
    colorBgElevated,
    colorBorderSecondary,
    colorBorder,
    colorText,
    colorTextSecondary,
    colorPrimary,
    colorTextLightSolid,
    colorError,
    colorErrorBg,
    colorFillTertiary,
    colorFillSecondary,
    colorFillQuaternary,
    borderRadiusLG,
    borderRadiusSM,
    fontFamily,
    fontSize,
    fontSizeSM,
    fontFamilyCode,
    topAreaHeight,
    bottomAreaHeight,
    headerHeight,
    resizeHandleSize,
    stripeMinWidth,
    panelTitleFontSize,
    glowWidth,
    glowHeight,
    glowBlur,
    glowOpacity,
    glowTop,
    glowLeft,
    undockedZIndex,
  } = token;

  const skeletonCls = `${componentCls}-skeleton`;
  const topAreaCls = `${componentCls}-top-area`;
  const bottomAreaCls = `${componentCls}-bottom-area`;
  const centerAreaCls = `${componentCls}-center-area`;
  const handleCls = `${componentCls}-handle`;
  const undockedCls = `${componentCls}-undocked`;
  const panelCls = `${componentCls}-panel`;
  const actionBtnCls = `${panelCls}__action-btn`;
  const widgetErrorCls = `${componentCls}-widget-error`;
  const titleCls = `${componentCls}-title`;
  // Button 的根类来自 ConfigProvider 前缀（FullToken 提供 asCls，如 `.as`）
  const buttonCls = `${asCls}-btn`;

  // 用 color-mix 生成渐变各段的颜色强度，整体透明度由 glow 元素的
  // opacity 控制。这样 CSS 变量模式下无需对 token 做数值乘法。
  const primaryWithOpacity = (percent: number) =>
    `color-mix(in srgb, ${colorPrimary} ${percent}%, transparent)`;

  // 渲染为 ui-next Button 时，用更高优先级覆盖其 variant/text 默认样式
  const actionBtnButtonCls = `${panelCls} ${actionBtnCls}${actionBtnCls}${buttonCls}`;
  const actionBtnButtonActiveCls = `${panelCls} ${actionBtnCls}--active${actionBtnCls}--active${actionBtnCls}${buttonCls}`;

  return {
    // ============================== Root ==============================
    [componentCls]: {
      ...resetComponent(token),
      position: 'relative',
      width: '100%',
      height: '100%',
      contain: 'strict',
      fontFamily,
      fontSize,
      color: colorText,
      background: colorBgLayout,
      isolation: 'isolate',

      '*, *::before, *::after': {
        boxSizing: 'border-box',
      },

      '[data-workbench-offscreen]': {
        display: 'none',
      },
    },

    [`${componentCls}-layered`]: {
      position: 'relative',
      display: 'flex',
      height: '100%',
      minHeight: 0,
    },

    [`${componentCls}-glow`]: {
      position: 'absolute',
      top: glowTop,
      left: glowLeft,
      zIndex: 0,
      width: glowWidth,
      height: glowHeight,
      opacity: glowOpacity,
      pointerEvents: 'none',
      background: `radial-gradient(ellipse at 20% 5%, ${primaryWithOpacity(100)} 0%, ${primaryWithOpacity(62.5)} 30%, ${primaryWithOpacity(37.5)} 60%, transparent 100%)`,
      filter: `blur(${glowBlur}px)`,
    },

    // ============================ Skeleton ============================
    [skeletonCls]: {
      display: 'flex',
      flex: 1,
      flexDirection: 'column',
      minWidth: 0,
      minHeight: 0,

      '&__body': {
        display: 'flex',
        flex: 1,
        flexDirection: 'row',
        minHeight: 0,
      },

      '&__stripe': {
        display: 'flex',
        flexShrink: 0,
        flexDirection: 'column',
        minWidth: stripeMinWidth,
      },

      '&__stripe-top': {
        flex: 1,
        overflow: 'hidden auto',
      },

      '&__separator, &__stripe-separator': {
        width: 20,
        height: 1,
        margin: '4px auto',
        background: colorBorder,
      },

      '&__center': {
        display: 'flex',
        flex: 1,
        flexDirection: 'row',
        minWidth: 0,
        minHeight: 0,
      },
    },

    // ============================ Top Area ============================
    [topAreaCls]: {
      display: 'grid',
      flexShrink: 0,
      gridTemplateColumns: '1fr auto 1fr',
      alignItems: 'center',
      width: '100%',
      height: topAreaHeight,
      padding: '0 12px',

      '&__toolbar-left': {
        display: 'flex',
        alignItems: 'center',
        justifySelf: 'start',
        minWidth: 0,
        overflow: 'hidden',
      },

      '&__toolbar-center': {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        justifySelf: 'center',
        minWidth: 0,
        whiteSpace: 'nowrap',
      },

      '&__toolbar-right': {
        display: 'flex',
        alignItems: 'center',
        justifySelf: 'end',
        minWidth: 0,
        overflow: 'hidden',
      },
    },

    // =========================== Bottom Area ==========================
    [bottomAreaCls]: {
      display: 'grid',
      flexShrink: 0,
      gridTemplateColumns: '1fr auto 1fr',
      alignItems: 'center',
      width: '100%',
      height: bottomAreaHeight,
      padding: '0 14px',
      fontSize: fontSizeSM,
      color: colorTextSecondary,
      userSelect: 'none',

      '&__left': {
        display: 'flex',
        alignItems: 'center',
        justifySelf: 'start',
        minWidth: 0,
      },

      '&__center': {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        justifySelf: 'center',
        whiteSpace: 'nowrap',
      },

      '&__right': {
        display: 'flex',
        alignItems: 'center',
        justifySelf: 'end',
        minWidth: 0,
      },
    },

    // ========================== Side Areas ============================
    [`${componentCls}-left-top-area`]: {
      display: 'flex',
      flex: 1,
      flexDirection: 'column',
      gap: 6,
      alignItems: 'center',
      padding: '6px 4px',
      overflow: 'hidden auto',
    },

    [`${componentCls}-left-bottom-area, ${componentCls}-right-top-area, ${componentCls}-right-bottom-area, ${componentCls}-bottom-left-area, ${componentCls}-bottom-right-area`]:
      {
        display: 'flex',
        flexShrink: 0,
        flexDirection: 'column',
        gap: 6,
        alignItems: 'center',
        padding: '6px 4px',
      },

    // ============================ Center ==============================
    [centerAreaCls]: {
      position: 'relative',
      display: 'flex',
      flex: 1,
      flexDirection: 'column',
      minWidth: 0,
      minHeight: 0,

      '&__main': {
        display: 'flex',
        flex: 1,
        flexDirection: 'row',
        minHeight: 0,
      },

      '&__left, &__right': {
        display: 'flex',
        flexShrink: 0,
        flexDirection: 'column',
        minHeight: 0,
      },

      '&__docked-panels': {
        display: 'flex',
        flex: 1,
        flexDirection: 'column',
        minHeight: 0,

        [`> ${panelCls}`]: {
          flex: 1,
          minHeight: 0,
        },
      },

      '&__editor': {
        position: 'relative',
        flex: 1,
        minWidth: 0,
        minHeight: 0,
        overflow: 'hidden',
        background: colorBgElevated,
        borderRadius: borderRadiusLG,
      },

      '&__bottom': {
        display: 'flex',
        flexShrink: 0,
        flexDirection: 'row',
        minHeight: 0,

        [`> ${panelCls}`]: {
          flex: 1,
          minWidth: 0,
        },
      },
    },

    // =========================== Offscreen ============================
    [`${centerAreaCls}__offscreen, ${componentCls}-offscreen`]: {
      display: 'none',
    },

    // ============================ Handle ==============================
    [handleCls]: {
      zIndex: 10,
      flexShrink: 0,
      background: 'transparent',
      transition: 'background-color 0.15s',

      '&:hover': {
        backgroundColor: colorFillQuaternary,
      },

      '&:active': {
        backgroundColor: colorFillSecondary,
      },

      '&--x': {
        alignSelf: 'stretch',
        width: resizeHandleSize,
        height: 'auto',
        cursor: 'col-resize',
      },

      '&--y': {
        alignSelf: 'stretch',
        height: resizeHandleSize,
        cursor: 'row-resize',
      },

      '&--edge-right, &--edge-left': {
        flexShrink: 0,
        alignSelf: 'stretch',
        width: resizeHandleSize,
        cursor: 'col-resize',
      },

      '&--edge-top': {
        flexShrink: 0,
        alignSelf: 'stretch',
        height: resizeHandleSize,
        cursor: 'row-resize',
      },

      '&--bottom-edge': {
        alignSelf: 'auto',
      },

      '&--maximized': {
        backgroundColor: colorFillSecondary,
      },
    },

    // =========================== Undocked =============================
    [undockedCls]: {
      position: 'absolute',
      zIndex: undockedZIndex,
      display: 'flex',

      '&--left': {
        top: 0,
        left: 0,
        flexDirection: 'row',
        height: '100%',

        [`> ${panelCls}`]: {
          flex: 1,
          minWidth: 0,
        },
      },

      '&--right': {
        top: 0,
        right: 0,
        flexDirection: 'row',
        height: '100%',

        [`> ${panelCls}`]: {
          flex: 1,
          minWidth: 0,
        },
      },

      '&--bottom': {
        right: 0,
        bottom: 0,
        left: 0,
        flexDirection: 'column',

        [`> ${panelCls}`]: {
          flex: 1,
          minHeight: 0,
        },
      },

      [`> ${handleCls}`]: {
        backgroundColor: colorBgLayout,

        '&:hover': {
          backgroundColor: colorFillTertiary,
        },

        '&:active': {
          backgroundColor: colorFillSecondary,
        },
      },
    },

    // ============================= Panel ==============================
    [panelCls]: {
      position: 'relative',
      display: 'flex',
      flexShrink: 0,
      flexDirection: 'column',
      minHeight: 0,
      overflow: 'hidden',
      background: colorBgContainer,
      borderRadius: borderRadiusLG,

      '&__header': {
        display: 'flex',
        flexShrink: 0,
        gap: 4,
        alignItems: 'center',
        height: headerHeight,
        padding: '0 8px',
        userSelect: 'none',
        borderBottom: `1px solid ${colorBorderSecondary}`,
      },

      '&__title': {
        flex: 1,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        fontSize: panelTitleFontSize,
        fontWeight: 600,
        color: colorTextSecondary,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        whiteSpace: 'nowrap',
      },

      '&__actions': {
        display: 'flex',
        gap: 2,
        alignItems: 'center',
        marginLeft: 'auto',
      },

      '&__body': {
        flex: 1,
        minHeight: 0,
        overflow: 'hidden auto',
      },

      '&__content': {
        height: '100%',
        minHeight: 0,
      },
    },

    // ===================== Panel Action Button =======================
    [actionBtnCls]: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 22,
      height: 22,
      padding: 0,
      color: colorTextSecondary,
      cursor: 'pointer',
      background: 'transparent',
      border: 'none',
      borderRadius: borderRadiusSM,
      transition: 'background-color 0.1s, color 0.1s',

      '&:hover': {
        color: colorText,
        backgroundColor: colorFillTertiary,
      },

      '&:active': {
        color: colorText,
        backgroundColor: colorFillSecondary,
      },

      '&--active': {
        color: colorText,
        backgroundColor: colorFillSecondary,
      },

      '&:disabled': {
        color: colorTextSecondary,
        cursor: 'not-allowed',
        opacity: 0.4,
      },
    },

    // 当 action-btn 渲染为 ui-next Button 时，压过 `.as-btn` 及其 variant 的
    // hover / active 规则（Button 模板悬停规则最高为 4 个类/伪类，
    // 这里选择器为 6 个类/伪类起，悬停时 7 个）。
    [actionBtnButtonCls]: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 22,
      height: 22,
      padding: 0,
      borderRadius: borderRadiusSM,
      boxShadow: 'none',
      transition: 'background-color 0.1s, color 0.1s',

      [`&:not(:disabled):not(${buttonCls}-disabled)`]: {
        color: colorTextSecondary,
        backgroundColor: 'transparent',
        border: 'none',

        '&:hover': {
          color: colorText,
          backgroundColor: colorFillTertiary,
          border: 'none',
        },

        '&:active': {
          color: colorText,
          backgroundColor: colorFillSecondary,
          border: 'none',
        },
      },
    },

    [actionBtnButtonActiveCls]: {
      [`&:not(:disabled):not(${buttonCls}-disabled)`]: {
        color: colorText,
        backgroundColor: colorFillSecondary,
        border: 'none',

        '&:hover': {
          color: colorText,
          backgroundColor: colorFillSecondary,
          border: 'none',
        },

        '&:active': {
          color: colorText,
          backgroundColor: colorFillSecondary,
          border: 'none',
        },
      },
    },

    // ========================== Widget Error ==========================
    [widgetErrorCls]: {
      padding: 16,
      color: colorError,
      fontSize: fontSizeSM,

      pre: {
        margin: '8px 0 0',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        fontFamily: fontFamilyCode,
        background: colorErrorBg,
        borderRadius: borderRadiusSM,
        padding: 8,
        overflow: 'auto',
      },
    },

    // =========================== Title View ===========================
    [titleCls]: {
      display: 'inline-flex',
      gap: 0,
      alignItems: 'center',
      justifyContent: 'center',
      lineHeight: 1,
      transition:
        'color 0.15s ease, background-color 0.15s ease, opacity 0.15s ease',

      // ---------------------- Size ----------------------
      '&--small': {
        fontSize: 10,

        [`${titleCls}__icon`]: {
          width: 16,
          height: 16,
          fontSize: 14,
        },
      },

      '&--middle': {
        fontSize: 11,

        [`${titleCls}__icon`]: {
          width: 20,
          height: 20,
          fontSize: 16,
        },
      },

      '&--large': {
        fontSize: 13,

        [`${titleCls}__icon`]: {
          width: 24,
          height: 24,
          fontSize: 20,
        },
      },

      // --------------------- Layout ---------------------
      '&--icon-only': {
        width: 32,
        height: 32,
        borderRadius: borderRadiusLG,

        [`${titleCls}__icon`]: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        },

        [`${titleCls}__label`]: {
          display: 'none',
        },
      },

      '&--stacked': {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: 34,
        padding: '4px 3px 3px',
        borderRadius: borderRadiusLG,

        [`${titleCls}__icon`]: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 1,
        },

        [`${titleCls}__label`]: {
          maxWidth: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          textAlign: 'center',
          whiteSpace: 'nowrap',
        },
      },

      '&--inline': {
        flexDirection: 'row',
        gap: 6,
        alignItems: 'center',

        [`${titleCls}__icon`]: {
          display: 'flex',
          flexShrink: 0,
          alignItems: 'center',
          justifyContent: 'center',
        },

        [`${titleCls}__label`]: {
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        },
      },

      // --------------------- States ---------------------
      '&--idle': {
        color: colorTextSecondary,
        cursor: 'pointer',
        background: 'transparent',

        '&:hover': {
          color: colorText,
          backgroundColor: colorFillTertiary,
          borderRadius: borderRadiusLG,
        },
      },

      '&--active': {
        color: colorText,
        cursor: 'pointer',
        backgroundColor: colorFillSecondary,
        borderRadius: borderRadiusLG,
      },

      '&--disabled': {
        color: colorTextSecondary,
        cursor: 'not-allowed',
        background: 'transparent',
        opacity: 0.4,
      },

      '&--error': {
        color: colorError,
        cursor: 'pointer',
        background: 'transparent',

        [`${titleCls}__icon`]: {
          position: 'relative',

          '&::after': {
            position: 'absolute',
            top: -2,
            right: -2,
            width: 6,
            height: 6,
            content: '""',
            background: colorError,
            borderRadius: '50%',
          },
        },
      },

      // focused 是独立维度，可与任一状态类叠加；组合选择器保证覆盖 idle:hover 等
      '&--focused, &--idle&--focused, &--active&--focused, &--disabled&--focused, &--error&--focused':
        {
          color: colorTextLightSolid,
          backgroundColor: colorPrimary,
          borderRadius: borderRadiusLG,
        },

      // -------------------- Children --------------------
      [`${titleCls}__icon`]: {
        display: 'flex',
        flexShrink: 0,
        alignItems: 'center',
        justifyContent: 'center',
      },

      [`${titleCls}__label`]: {
        display: 'block',
        fontWeight: 400,
        userSelect: 'none',
      },

      // Base child rules above are emitted after the mode rules and have the
      // same specificity, so keep the icon-only label hidden explicitly last.
      [`&--icon-only ${titleCls}__label`]: {
        display: 'none',
      },
    },
  };
};

export const prepareComponentToken: GetDefaultToken<'Workbench'> = () => ({
  topAreaHeight: 42,
  bottomAreaHeight: 24,
  headerHeight: 36,
  resizeHandleSize: 4,
  stripeMinWidth: 6,
  panelTitleFontSize: 12,
  glowWidth: 620,
  glowHeight: 420,
  glowBlur: 40,
  glowOpacity: 0.16,
  glowTop: -80,
  glowLeft: '50%',
  undockedZIndex: 100,
});

// ============================== Export ==============================
export default genStyleHooks(
  'Workbench',
  genWorkbenchStyle,
  prepareComponentToken,
  {
    unitless: {
      glowOpacity: true,
      undockedZIndex: true,
    },
  },
);

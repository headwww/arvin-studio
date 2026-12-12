import type { CSSInterpolation } from '@arvin-studio/cssinjs';

import type { GanttToken } from './interface';

import { unit } from '@arvin-studio/cssinjs';

import { genCssVar } from '../../theme/util/genStyleUtils';

export function genBodyStyle(token: GanttToken): CSSInterpolation {
  const {
    componentCls,
    asCls,
    contentFontSize,
    loadingBackgroundColor,
    layoutBackgroundColor,
    tableDefaultWidth,
    splitBarWidth,
    splitBarActionBtnWidth,
    splitBarActionBtnHeight,
    splitBarBackgroundColor,
    splitBarHoverBackgroundColor,
    resizableLineColor,
    scrollbarWidth,
    scrollbarHeight,
    borderColor,
    borderWidth,
    borderRadius,
    inputBorderColor,
    primaryColor,
    viewCellHeight,
    defaultCellWidth,
    headerBackgroundColor,
    footerBackgroundColor,
    cellValidateErrorColor,
    rowStripedBackgroundColor,
    rowCheckedBackgroundColor,
    rowCurrentBackgroundColor,
    rowHoverBackgroundColor,
    rowHoverStripedBackgroundColor,
    rowHoverCheckedBackgroundColor,
    rowHoverCurrentBackgroundColor,
  } = token;

  const [varName, varRef] = genCssVar(asCls, 'gantt');
  // 甘特引用的是表格组件内部的 DOM，类名由同一个根前缀拼出来
  const tableCls = `${asCls}-table`;
  const tableBorderWidth = unit(borderWidth);
  const viewCls = `${componentCls}-view`;

  return {
    [componentCls]: {
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      fontSize: contentFontSize,

      // 运行时由 JS 改写的变量，这里给默认值
      [varName('scrollbar-y-width')]: scrollbarWidth,
      [varName('current-split-bar-action-btn-offset-left')]: '0px',

      // 加载中
      '&.is--loading': {
        '&:before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 99,
          userSelect: 'none',
          backgroundColor: loadingBackgroundColor,
        },
      },

      // 最大化
      '&.is--maximize': {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        padding: '0.5em 1em',
        backgroundColor: layoutBackgroundColor,
      },

      // 拖拽分栏中：盖一层透明遮罩，避免子组件抢事件
      '&.is--split-drag': {
        cursor: 'col-resize',

        [`& ${componentCls}--table-wrapper, & ${componentCls}--view-wrapper`]: {
          '&::after': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 1,
            background: 'transparent',
            userSelect: 'none',
          },
        },
      },

      [`& ${componentCls}--top-wrapper, & ${componentCls}--bottom-wrapper`]: {
        position: 'relative',
      },

      [`${componentCls}--gantt-container`]: {
        position: 'relative',
        display: 'flex',
        flexDirection: 'row',
        flexGrow: 1,
        overflow: 'hidden',

        // 收起左侧表格
        '&.hide--left': {
          [`& > ${componentCls}--table-wrapper`]: {
            width: '0 !important',
            flexShrink: 0,
            flexGrow: 'unset',
          },
        },

        // 收起右侧任务视图
        '&.hide--right': {
          [`& > ${componentCls}--view-wrapper`]: {
            width: '0 !important',
            flexShrink: 0,
            flexGrow: 'unset',
          },
        },

        // 左右都展开：表格固定宽度 + 分割条占位
        '&.show--left.show--right': {
          [`& > ${componentCls}--table-wrapper`]: {
            flexGrow: 'unset',
            flexShrink: 0,
            width: tableDefaultWidth,
          },

          [`${componentCls}--view-split-bar`]: {
            width: splitBarWidth,
          },
        },

        // 折叠按钮自动隐藏
        '&.is--ah-split-btn': {
          [`& > ${componentCls}--view-split-bar`]: {
            [`${componentCls}--view-split-bar-action-btn`]: {
              opacity: 0,
            },
          },

          '&:hover': {
            [`& > ${componentCls}--view-split-bar`]: {
              [`${componentCls}--view-split-bar-action-btn`]: {
                opacity: 1,
              },
            },
          },
        },

        // 虚拟滚动条自动隐藏：穿透到左侧表格内部的 track
        '&.is--virtual-scrollbar.ov-x--auto-hide': {
          '&:hover': {
            [`& > ${componentCls}--table-wrapper > ${tableCls} > ${tableCls}--render-wrapper > ${tableCls}--layout-wrapper > ${tableCls}-scrollbar > ${tableCls}-scrollbar--track-x`]:
              {
                opacity: 1,
              },
          },

          [`& > ${componentCls}--table-wrapper > ${tableCls} > ${tableCls}--render-wrapper > ${tableCls}--layout-wrapper > ${tableCls}-scrollbar > ${tableCls}-scrollbar--track-x`]:
            {
              opacity: 0,
              transition: 'opacity 0.8s ease-in-out',
            },
        },

        '&.is--virtual-scrollbar.ov-y--auto-hide': {
          '&:hover': {
            [`& > ${componentCls}--table-wrapper > ${tableCls} > ${tableCls}--render-wrapper > ${tableCls}--layout-wrapper > ${tableCls}-scrollbar > ${tableCls}-scrollbar--track-y`]:
              {
                opacity: 1,
              },
          },

          [`& > ${componentCls}--table-wrapper > ${tableCls} > ${tableCls}--render-wrapper > ${tableCls}--layout-wrapper > ${tableCls}-scrollbar > ${tableCls}-scrollbar--track-y`]:
            {
              opacity: 0,
              transition: 'opacity 0.8s ease-in-out',
            },
        },

        // 收起一侧时，分割条按钮要让出滚动条位置
        '&.is--scroll-y': {
          '&.sy-pos--right.hide--right, &.sy-pos--left.hide--left': {
            [varName('current-split-bar-action-btn-offset-left')]:
              scrollbarWidth,
          },
        },
      },

      [`& ${componentCls}--left-wrapper, & ${componentCls}--right-wrapper`]: {
        flexShrink: 0,
        overflow: 'auto',
        outline: 0,
      },

      [`& ${componentCls}--table-wrapper, & ${componentCls}--view-wrapper`]: {
        position: 'relative',
        flexGrow: 1,
        overflow: 'hidden',
      },

      [`& ${componentCls}--view-split-bar-handle`]: {
        backgroundColor: splitBarBackgroundColor,

        '&:hover, &:active': {
          backgroundColor: splitBarHoverBackgroundColor,
        },
      },

      // 展开/收起动画
      '&.is--animat': {
        [`& ${componentCls}--table-wrapper`]: {
          transition: 'width 0.3s ease-in-out',
        },
      },

      '&.show--animat.hide--right': {
        [`& ${componentCls}--table-wrapper`]: {
          width: `calc(100% - ${unit(splitBarWidth)})`,
          flexShrink: 0,
          flexGrow: 'unset',
        },
      },

      // 边框线
      [`${componentCls}--border-line`]: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 10,
        pointerEvents: 'none',
        border: `${tableBorderWidth} solid ${borderColor}`,
      },

      '&.border--full': {
        [`${componentCls}-view--header-column,
          ${componentCls}-view--body-column,
          ${componentCls}-view--footer-column`]: {
          backgroundImage: `linear-gradient(${borderColor}, ${borderColor}), linear-gradient(${borderColor}, ${borderColor})`,
          backgroundRepeat: 'no-repeat',
          backgroundSize: `${tableBorderWidth} 100%, 100% ${tableBorderWidth}`,
          backgroundPosition: 'right top, right bottom',
        },
      },

      '&.border--default, &.border--full, &.border--outer, &.border--inner': {
        [`${componentCls}-view--scroll-y-top-corner,
            ${componentCls}-view--scroll-y-bottom-corner`]: {
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 1,
            borderWidth: 0,
            borderStyle: 'solid',
            borderColor,
          },
        },

        [`${componentCls}-view--scroll-y-top-corner`]: {
          '&::before': {
            borderBottomWidth: tableBorderWidth,
          },
        },

        [`${componentCls}-view--scroll-y-bottom-corner`]: {
          borderTop: `${tableBorderWidth} solid ${borderColor}`,
        },

        [`${componentCls}-view--scroll-x-handle-appearance`]: {
          position: 'absolute',
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          pointerEvents: 'none',
        },

        '&.sx-pos--top': {
          [`${componentCls}-view--scroll-x-handle-appearance`]: {
            top: 0,
            borderBottom: `${tableBorderWidth} solid ${borderColor}`,
          },
        },

        '&.sx-pos--bottom': {
          [`${componentCls}-view--scroll-x-handle-appearance`]: {
            bottom: 0,
            height: `calc(100% + ${tableBorderWidth})`,
            borderTop: `${tableBorderWidth} solid ${borderColor}`,
          },
        },
      },

      '&.border--default, &.border--full': {
        [`${componentCls}-view--scroll-y-top-corner,
          ${componentCls}-view--scroll-y-bottom-corner`]: {
          '&::before': {
            borderLeftWidth: tableBorderWidth,
            borderRightWidth: tableBorderWidth,
          },
        },

        [`${componentCls}-view--scroll-y-handle-appearance`]: {
          position: 'absolute',
          top: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          pointerEvents: 'none',
        },

        '&.sy-pos--left': {
          [`${componentCls}-view--scroll-y-handle-appearance`]: {
            left: 0,
            borderRight: `${tableBorderWidth} solid ${borderColor}`,
          },
        },

        '&.sy-pos--right': {
          [`${componentCls}-view--scroll-y-top-corner,
            ${componentCls}-view--scroll-y-bottom-corner`]: {
            '&::before': {
              width: 'calc(100% + 1px)',
              left: -1,
            },
          },

          [`${componentCls}-view--scroll-y-handle-appearance`]: {
            right: 0,
            width: `calc(100% + ${tableBorderWidth})`,
            borderLeft: `${tableBorderWidth} solid ${borderColor}`,
          },
        },
      },

      '&.border--default, &.border--inner': {
        [`${componentCls}-view--header-column,
          ${componentCls}-view--body-column,
          ${componentCls}-view--footer-column`]: {
          backgroundImage: `linear-gradient(${borderColor}, ${borderColor})`,
          backgroundRepeat: 'no-repeat',
          backgroundSize: `100% ${tableBorderWidth}`,
          backgroundPosition: 'right bottom',
        },
      },

      '&.border--default, &.border--full, &.border--inner': {
        [`${componentCls}-view--footer-wrapper`]: {
          borderTop: `${tableBorderWidth} solid ${borderColor}`,
        },
      },

      '&.border--inner': {
        [`${componentCls}--border-line`]: {
          borderWidth: '0 0 1px 0',
        },
      },

      '&.border--none': {
        [`${componentCls}--border-line`]: {
          display: 'none',
        },
      },

      // 运行时由 JS 改写的变量
      [varName('view-cell-height')]: viewCellHeight,
      [varName('scrollbar-x-height')]: scrollbarHeight,
    },

    // 分割条
    [`${componentCls}--view-split-bar`]: {
      width: 0,
      flexShrink: 0,
      position: 'relative',
      userSelect: 'none',

      '&.is--resize': {
        cursor: 'col-resize',
      },
    },

    [`${componentCls}--view-split-bar-handle`]: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      zIndex: 3,
    },

    [`${componentCls}--view-split-bar-btn-wrapper`]: {
      position: 'absolute',
      width: '100%',
      top: '50%',
      transform: 'translateY(-50%)',
      zIndex: 5,
      pointerEvents: 'none',
    },

    [`${componentCls}--view-split-bar-action-btn`]: {
      position: 'absolute',
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      height: splitBarActionBtnHeight,
      width: splitBarActionBtnWidth,
      borderRadius,
      backgroundColor: splitBarBackgroundColor,
      border: `1px solid ${inputBorderColor}`,
      pointerEvents: 'all',
      cursor: 'pointer',
      userSelect: 'none',
      transition: 'all 0.1s',

      '&:hover': {
        color: '#ffffff',
        backgroundColor: primaryColor,
      },

      '&:active': {
        transform: 'scale(0.9)',
      },

      '&.is--prev': {
        left: `calc(${splitBarActionBtnWidth} * -1 - ${varRef('current-split-bar-action-btn-offset-left')} - 0.2em)`,
      },

      '&.is--next': {
        right: `calc(${splitBarActionBtnWidth} * -1 - ${varRef('current-split-bar-action-btn-offset-left')} - 0.2em)`,
      },

      '& i': {
        fontSize: '0.5em',
      },
    },

    // 布局容器
    [`${componentCls}--layout-body-wrapper`]: {
      display: 'flex',
      flexDirection: 'row',
      overflow: 'auto',
      flexGrow: 1,
    },

    [`${componentCls}--layout-body-content-wrapper`]: {
      display: 'flex',
      flexDirection: 'column',
      flexGrow: 1,
      overflow: 'hidden',
    },

    [`${componentCls}--layout-header-wrapper,
      ${componentCls}--layout-footer-wrapper,
      ${componentCls}--layout-aside-left-wrapper,
      ${componentCls}--layout-aside-right-wrapper`]: {
      flexShrink: 0,
      overflow: 'auto',
    },

    // 拖拽分隔提示线
    [`${componentCls}--resizable-split-tip`]: {
      display: 'none',
      position: 'absolute',
      top: 0,
      left: 0,
      width: 1,
      height: '100%',
      zIndex: 7,
      pointerEvents: 'none',
      userSelect: 'none',
      cursor: 'col-resize',

      '&::before': {
        content: '""',
        display: 'block',
        height: '100%',
        backgroundColor: resizableLineColor,
      },
    },

    [`${componentCls}--resizable-split-tip-number`]: {
      position: 'absolute',
      top: 0,
      left: 0,
      userSelect: 'none',
      pointerEvents: 'none',
    },

    [`${componentCls}--resizable-split-number-left,
      ${componentCls}--resizable-split-number-right`]: {
      position: 'absolute',
      padding: '0.25em 0.25em',
      fontSize: 12,
      borderRadius,
      whiteSpace: 'nowrap',
      color: '#ffffff',
      backgroundColor: resizableLineColor,
    },

    [`${componentCls}--resizable-split-number-left`]: {
      right: 0,
    },

    [`${componentCls}--resizable-split-number-right`]: {
      left: 1,
    },

    // 加载中：滚动区先隐藏
    [`${componentCls}.is--loading`]: {
      [`& > ${viewCls}--scroll-x-virtual`]: {
        visibility: 'hidden',
      },

      [`& > ${viewCls}--layout-wrapper`]: {
        [`& > ${viewCls}--scroll-y-virtual`]: {
          visibility: 'hidden',
        },
      },
    },

    // 任务视图
    [viewCls]: {
      flexGrow: 1,
      overflow: 'hidden',

      [`${tableCls}-body--x-space`]: {
        width: '100%',
        height: 1,
        marginBottom: -1,
      },

      [`${tableCls}-body--y-space`]: {
        width: 0,
        float: 'left',
      },

      [`${viewCls}--scroll-x-virtual`]: {
        height: 0,
      },

      [`${viewCls}--scroll-y-virtual`]: {
        width: 0,
      },

      [`${viewCls}--scroll-x-virtual, ${viewCls}--scroll-y-virtual`]: {
        visibility: 'hidden',
        position: 'relative',
        flexShrink: 0,
        zIndex: 7,
      },

      [`${viewCls}--scroll-x-handle,
        ${viewCls}--scroll-y-handle,
        ${viewCls}--scroll-x-wrapper,
        ${viewCls}--scroll-y-wrapper,
        ${viewCls}--scroll-y-top-corner,
        ${viewCls}--scroll-y-bottom-corner,
        ${viewCls}--scroll-x-left-corner,
        ${viewCls}--scroll-x-right-corner`]: {
        position: 'absolute',
      },

      [`${viewCls}--scroll-x-handle, ${viewCls}--scroll-x-wrapper`]: {
        width: '100%',
        left: 0,
        bottom: 0,
      },

      [`${viewCls}--scroll-x-handle`]: {
        overflowY: 'hidden',
        overflowX: 'scroll',
        height: scrollbarHeight,
      },

      [`${viewCls}--scroll-x-wrapper`]: {
        height: '100%',
      },

      [`${viewCls}--scroll-y-handle, ${viewCls}--scroll-y-wrapper`]: {
        width: '100%',
        height: '100%',
        right: 0,
        top: 0,
      },

      [`${viewCls}--scroll-y-handle`]: {
        overflowY: 'scroll',
        overflowX: 'hidden',
        width: scrollbarWidth,
        height: '100%',
      },

      [`${viewCls}--scroll-x-space`]: {
        height: 1,
      },

      [`${viewCls}--scroll-y-space`]: {
        width: 1,
      },

      [`${viewCls}--scroll-x-left-corner,
        ${viewCls}--scroll-x-right-corner,
        ${viewCls}--scroll-y-top-corner,
        ${viewCls}--scroll-y-bottom-corner`]: {
        display: 'none',
        position: 'absolute',
      },

      [`${viewCls}--scroll-x-left-corner,
        ${viewCls}--scroll-x-right-corner`]: {
        bottom: 0,
        width: 0,
        height: '100%',

        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          borderWidth: tableBorderWidth,
          borderStyle: 'solid',
          borderColor,
        },
      },

      [`${viewCls}--scroll-x-left-corner`]: {
        left: 0,
      },

      [`${viewCls}--scroll-x-right-corner`]: {
        right: 0,
      },

      [`${viewCls}--scroll-y-top-corner`]: {
        backgroundColor: headerBackgroundColor,
      },

      [`${viewCls}--scroll-y-top-corner, ${viewCls}--scroll-y-bottom-corner`]: {
        top: 0,
        right: 0,
        width: '100%',
        height: 0,
      },

      [`${viewCls}--scroll-y-bottom-corner`]: {
        marginTop: -1,
      },
    },

    // 只在右侧有滚动条 / 底部滚动条时，角上的边框要让开
    [`${componentCls}.sy-pos--right`]: {
      [`${viewCls}--scroll-x-right-corner`]: {
        right: 1,

        '&::before': {
          borderRight: 0,
        },
      },
    },

    [`${componentCls}.sx-pos--bottom`]: {
      [`${viewCls}--scroll-x-right-corner`]: {
        bottom: 1,

        '&::before': {
          borderBottom: 0,
        },
      },
    },

    // 视图布局
    [`${viewCls}--layout-wrapper`]: {
      display: 'flex',
      flexDirection: 'row',
      backgroundColor: footerBackgroundColor,
    },

    [`${viewCls}--viewport-wrapper`]: {
      position: 'relative',
      overflow: 'hidden',
      flexGrow: 1,
    },

    [`${viewCls}--render-vars`]: {
      width: 0,
      height: 0,
      overflow: 'hidden',
    },

    [`${viewCls}--column-info`]: {
      width: defaultCellWidth,
    },

    // 表格
    [`${viewCls}--header-table, ${viewCls}--body-table`]: {
      border: 0,
      borderSpacing: 0,
      borderCollapse: 'separate',
      tableLayout: 'fixed',

      col: {
        width: defaultCellWidth,
      },
    },

    [`${viewCls}--body-table`]: {
      userSelect: 'none',
    },

    [`${viewCls}--header-wrapper`]: {
      backgroundColor: headerBackgroundColor,
    },

    [`${viewCls}--footer-wrapper`]: {
      marginTop: `calc(${tableBorderWidth} * -1)`,
      backgroundColor: footerBackgroundColor,
    },

    [`${viewCls}--header-wrapper, ${viewCls}--body-wrapper`]: {
      overflow: 'hidden',
    },

    [`${viewCls}--header-inner-wrapper`]: {
      overflowY: 'hidden',
      overflowX: 'scroll',
    },

    [`${viewCls}--body-inner-wrapper`]: {
      overflowY: 'scroll',
      overflowX: 'scroll',
    },

    [`${viewCls}--header-inner-wrapper, ${viewCls}--body-inner-wrapper`]: {
      position: 'relative',
      width: '100%',
      height: '100%',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      webkitOverflowScrolling: 'touch',

      '&::-webkit-scrollbar': {
        display: 'none',
      },
    },

    // 单元格
    [`${viewCls}--header-column`]: {
      textAlign: 'center',
      fontSize: '1em',
      height: varRef('view-cell-height'),

      '&.is--now': {
        color: primaryColor,
      },
    },

    [`${viewCls}--header-column,
      ${viewCls}--body-column,
      ${viewCls}--footer-column`]: {
      position: 'relative',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },

    // 行删除线
    [`${viewCls}--body-row`]: {
      '&.row--pending': {
        [`& > ${viewCls}--body-column`]: {
          '&::after': {
            content: '""',
            position: 'absolute',
            top: '50%',
            left: 0,
            width: '100%',
            height: 0,
            borderBottom: `1px solid ${cellValidateErrorColor}`,
            zIndex: 1,
          },
        },
      },

      // 行高亮
      '&.row--stripe': {
        backgroundColor: rowStripedBackgroundColor,
      },

      '&.row--radio, &.row--checked': {
        backgroundColor: rowCheckedBackgroundColor,
      },

      '&.row--current': {
        backgroundColor: rowCurrentBackgroundColor,
      },

      '&.row--hover': {
        backgroundColor: rowHoverBackgroundColor,

        '&.row--stripe': {
          backgroundColor: rowHoverStripedBackgroundColor,
        },

        '&.row--radio, &.row--checked': {
          backgroundColor: rowHoverCheckedBackgroundColor,
        },

        '&.row--current': {
          backgroundColor: rowHoverCurrentBackgroundColor,
        },
      },

      // 行拖拽
      '&.row--drag-move': {
        transition: 'transform 0.5s ease',
      },

      '&.row--drag-origin': {
        [`& > ${viewCls}--body-column`]: {
          opacity: 0.3,
        },
      },

      // 最后一行行高拖拽把手收窄
      '&:last-child': {
        [`${viewCls}--body-column`]: {
          [`${viewCls}-cell--row-resizable`]: {
            height: '0.4em',
            bottom: 0,
          },
        },
      },
    },

    // 行高拖拽把手
    [`${viewCls}--body-column`]: {
      [`${viewCls}-cell--row-resizable`]: {
        position: 'absolute',
        left: 0,
        bottom: '-0.4em',
        height: '0.8em',
        width: '100%',
        textAlign: 'center',
        zIndex: 1,
        cursor: 'row-resize',
      },
    },

    // 当前时间线
    [`${viewCls}--chart-now-line`]: {
      position: 'absolute',
      left: 0,
      top: 0,
      height: '100%',

      '&::before': {
        content: '""',
        display: 'block',
        width: 1,
        height: '100%',
        backgroundColor: primaryColor,
      },
    },

    // 虚拟滚动条：给 viewport 让位
    [`${componentCls}--layout-wrapper`]: {
      '&.is--virtual-scrollbar': {
        '&.ov-padding': {
          '&.overflow-x': {
            [`&.sx-pos--top > ${viewCls}--viewport-wrapper`]: {
              paddingTop: varRef('scrollbar-x-height'),
            },

            [`&.sx-pos--bottom > ${viewCls}--viewport-wrapper`]: {
              paddingBottom: varRef('scrollbar-x-height'),
            },
          },

          '&.overflow-y': {
            [`&.sy-pos--left > ${viewCls}--viewport-wrapper`]: {
              paddingLeft: varRef('scrollbar-y-width'),
            },

            [`&.sy-pos--right > ${viewCls}--viewport-wrapper`]: {
              paddingRight: varRef('scrollbar-y-width'),
            },
          },
        },
      },

      [`& > ${componentCls}-scrollbar`]: {
        position: 'unset',
      },
    },
  };
}

import type { CSSInterpolation } from '@arvin-studio/cssinjs';

import type { GanttToken } from './interface';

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
    currentSplitBarActionBtnOffsetLeft,
    resizableLineColor,
    scrollbarWidth,
    scrollbarHeight,
    borderColor,
    borderWidth,
    borderRadius,
    primaryColor,
    viewCellHeight,
    defaultCellWidth,
    headerBackgroundColor,
    footerBackgroundColor,
    cellValidateErrorColor,
    rowStripedBackgroundColor,
    rowRadioCheckedBackgroundColor,
    rowCheckedBackgroundColor,
    rowCurrentBackgroundColor,
    rowHoverBackgroundColor,
    rowHoverStripedBackgroundColor,
    rowHoverRadioCheckedBackgroundColor,
    rowHoverCheckedBackgroundColor,
    rowHoverCurrentBackgroundColor,
    calc,
  } = token;

  const tableCls = `${asCls}-table`;
  const offsetLeftVar = `--${asCls.replaceAll('.', '')}-gantt-current-split-bar-action-btn-offset-left`;

  const componentStyle = {
    [componentCls]: {
      // 分割条按钮左侧偏移量，状态不同由容器覆盖
      [offsetLeftVar]: currentSplitBarActionBtnOffsetLeft,
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      fontSize: contentFontSize,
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
        // 视图内部的 loading 层不再重复着色
        [`& > ${componentCls}-view`]: {
          [`${tableCls}-loading`]: {
            backgroundColor: 'transparent',
          },
        },
        // 加载中隐藏视图的虚拟滚动条
        [`& > ${componentCls}-view--scroll-x-virtual`]: {
          visibility: 'hidden',
        },

        [`& > ${componentCls}-view--layout-wrapper`]: {
          [`& > ${componentCls}-view--scroll-y-virtual`]: {
            visibility: 'hidden',
          },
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

      // 左右拖拽调整比例中
      '&.is--split-drag': {
        cursor: 'col-resize',
        [`& ${componentCls}--table-wrapper,
        & ${componentCls}--view-wrapper`]: {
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

      // 视图虚拟滚动条
      [`${componentCls}-view--scroll-x-virtual, ${componentCls}-view--scroll-y-virtual`]:
        {
          visibility: 'hidden',
          position: 'relative',
          flexShrink: 0,
          zIndex: 7,
        },

      [`${componentCls}-view--scroll-x-virtual`]: {
        height: 0,
      },

      [`${componentCls}-view--scroll-y-virtual`]: {
        width: 0,
      },

      // 滚动条与四角
      [`${componentCls}-view--scroll-x-handle, ${componentCls}-view--scroll-y-handle, ${componentCls}-view--scroll-x-wrapper, ${componentCls}-view--scroll-y-wrapper, ${componentCls}-view--scroll-y-top-corner, ${componentCls}-view--scroll-y-bottom-corner, ${componentCls}-view--scroll-x-left-corner, ${componentCls}-view--scroll-x-right-corner`]:
        {
          position: 'absolute',
        },

      [`${componentCls}-view--scroll-x-handle, ${componentCls}-view--scroll-x-wrapper`]:
        {
          width: '100%',
          left: 0,
          bottom: 0,
        },

      [`${componentCls}-view--scroll-x-handle`]: {
        overflowY: 'hidden',
        overflowX: 'scroll',
        height: scrollbarHeight,
      },

      [`${componentCls}-view--scroll-x-wrapper`]: {
        height: '100%',
      },

      [`${componentCls}-view--scroll-y-handle, ${componentCls}-view--scroll-y-wrapper`]:
        {
          width: '100%',
          height: '100%',
          right: 0,
          top: 0,
        },

      [`${componentCls}-view--scroll-y-handle`]: {
        overflowY: 'scroll',
        overflowX: 'hidden',
        width: scrollbarWidth,
        height: '100%',
      },

      [`${componentCls}-view--scroll-x-space`]: {
        height: 1,
      },

      [`${componentCls}-view--scroll-y-space`]: {
        width: 1,
      },

      // 四角包边
      [`${componentCls}-view--scroll-x-left-corner, ${componentCls}-view--scroll-x-right-corner, ${componentCls}-view--scroll-y-top-corner, ${componentCls}-view--scroll-y-bottom-corner`]:
        {
          display: 'none',
          position: 'absolute',
        },

      [`${componentCls}-view--scroll-x-left-corner, ${componentCls}-view--scroll-x-right-corner`]:
        {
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
            borderWidth,
            borderStyle: 'solid',
            borderColor,
          },
        },

      [`${componentCls}-view--scroll-x-left-corner`]: {
        left: 0,
      },

      [`${componentCls}-view--scroll-x-right-corner`]: {
        right: 0,
      },

      '&.sy-pos--right': {
        [`${componentCls}-view--scroll-x-right-corner`]: {
          right: 1,

          '&::before': {
            borderRight: 0,
          },
        },
      },

      '&.sx-pos--bottom': {
        [`${componentCls}-view--scroll-x-right-corner`]: {
          bottom: 1,

          '&::before': {
            borderBottom: 0,
          },
        },
      },

      [`${componentCls}-view--scroll-y-top-corner`]: {
        backgroundColor: headerBackgroundColor,
      },

      [`${componentCls}-view--scroll-y-top-corner, ${componentCls}-view--scroll-y-bottom-corner`]:
        {
          top: 0,
          right: 0,
          width: '100%',
          height: 0,
        },

      [`${componentCls}-view--scroll-y-bottom-corner`]: {
        marginTop: '-1px',
      },

      // 主体容器
      // 视图布局
      [`${componentCls}-view--layout-wrapper`]: {
        display: 'flex',
        flexDirection: 'row',
        backgroundColor: layoutBackgroundColor,
      },

      [`${componentCls}-view--viewport-wrapper`]: {
        position: 'relative',
        overflow: 'hidden',
        flexGrow: 1,
      },

      // 变量宿主，宽高为 0
      [`${componentCls}-view--render-vars`]: {
        width: 0,
        height: 0,
        overflow: 'hidden',
      },

      // 列宽
      [`${componentCls}-view--column-info`]: {
        width: defaultCellWidth,
      },

      // 任务视图
      [`${componentCls}-view`]: {
        flexGrow: 1,
        overflow: 'hidden',

        [`${componentCls}-body--x-space`]: {
          width: '100%',
          height: 1,
          marginBottom: -1,
        },

        [`${componentCls}-body--y-space`]: {
          width: 0,
          float: 'left',
        },
      },

      // 表头 / 表体表格
      [`${componentCls}-view--header-table, ${componentCls}-view--body-table`]:
        {
          border: 0,
          borderSpacing: 0,
          borderCollapse: 'separate',
          tableLayout: 'fixed',

          col: {
            width: defaultCellWidth,
          },
        },

      [`${componentCls}-view--body-table`]: {
        userSelect: 'none',
      },

      [`${componentCls}-view--header-wrapper`]: {
        backgroundColor: headerBackgroundColor,
      },

      [`${componentCls}-view--footer-wrapper`]: {
        marginTop: calc(borderWidth).mul(-1).equal(),
        backgroundColor: footerBackgroundColor,
      },

      [`${componentCls}-view--header-wrapper, ${componentCls}-view--body-wrapper`]:
        {
          overflow: 'hidden',
        },

      [`${componentCls}-view--header-inner-wrapper`]: {
        overflowY: 'hidden',
        overflowX: 'scroll',
      },

      [`${componentCls}-view--body-inner-wrapper`]: {
        overflowY: 'scroll',
        overflowX: 'scroll',
      },

      [`${componentCls}-view--header-inner-wrapper, ${componentCls}-view--body-inner-wrapper`]:
        {
          position: 'relative',
          width: '100%',
          height: '100%',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',

          '&::-webkit-scrollbar': {
            display: 'none',
          },
        },

      [`${componentCls}-view--header-column`]: {
        textAlign: 'center',
        fontSize: '1em',
        height: viewCellHeight,

        '&.is--now': {
          color: primaryColor,
        },
      },

      [`${componentCls}-view--header-column, ${componentCls}-view--body-column, ${componentCls}-view--footer-column`]:
        {
          position: 'relative',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        },

      [`${componentCls}--gantt-container`]: {
        position: 'relative',
        display: 'flex',
        flexDirection: 'row',
        flexGrow: 1,
        overflow: 'hidden',
      },

      // 左右侧栏
      [`${componentCls}--left-wrapper, ${componentCls}--right-wrapper`]: {
        flexShrink: 0,
        overflow: 'auto',
        outline: 0,
      },

      // 表格区 / 视图区
      [`${componentCls}--table-wrapper, ${componentCls}--view-wrapper`]: {
        position: 'relative',
        flexGrow: 1,
        overflow: 'hidden',
      },

      // 分割条拖拽把手
      [`${componentCls}--view-split-bar-handle`]: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 3,
        backgroundColor: splitBarBackgroundColor,

        '&:hover, &:active': {
          backgroundColor: splitBarHoverBackgroundColor,
        },
      },
      // 拖拽后表格区宽度过渡
      '&.is--animat': {
        [`& ${componentCls}--table-wrapper`]: {
          transition: 'width 0.3s ease-in-out',
        },
      },

      // 表格区固定宽度并让出分割条
      '&.show--animat': {
        '&.hide--right': {
          [`${componentCls}--table-wrapper`]: {
            width: `calc(100% - ${splitBarWidth}) !important`,
            flexShrink: 0,
            flexGrow: 'unset',
          },
        },
      },

      // 完整边框：每列右侧分割线
      '&.border--full': {
        [`${componentCls}-view--header-column, ${componentCls}-view--body-column, ${componentCls}-view--footer-column`]:
          {
            backgroundImage: `linear-gradient(${borderColor}, ${borderColor}), linear-gradient(${borderColor}, ${borderColor})`,
            backgroundRepeat: 'no-repeat',
            backgroundSize: `${borderWidth} 100%, 100% ${borderWidth}`,
            backgroundPosition: 'right top, right bottom',
          },
      },
      // 四边框：四角包边 + 横向滚动条外观层
      '&.border--default, &.border--full, &.border--outer, &.border--inner': {
        [`${componentCls}-view--scroll-y-top-corner, ${componentCls}-view--scroll-y-bottom-corner`]:
          {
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
            borderBottomWidth: borderWidth,
          },
        },

        [`${componentCls}-view--scroll-y-bottom-corner`]: {
          borderTop: `${borderWidth} solid ${borderColor}`,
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
            borderBottom: `${borderWidth} solid ${borderColor}`,
          },
        },

        '&.sx-pos--bottom': {
          [`${componentCls}-view--scroll-x-handle-appearance`]: {
            bottom: 0,
            height: `calc(100% + ${borderWidth})`,
            borderTop: `${borderWidth} solid ${borderColor}`,
          },
        },
      },

      // default / full：角部左右包边 + 纵向滚动条外观层
      '&.border--default, &.border--full': {
        [`${componentCls}-view--scroll-y-top-corner, ${componentCls}-view--scroll-y-bottom-corner`]:
          {
            '&::before': {
              borderLeftWidth: borderWidth,
              borderRightWidth: borderWidth,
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
            borderRight: `${borderWidth} solid ${borderColor}`,
          },
        },

        // 右侧：角部补 1px，与把手包边对齐
        '&.sy-pos--right': {
          [`${componentCls}-view--scroll-y-top-corner, ${componentCls}-view--scroll-y-bottom-corner`]:
            {
              '&::before': {
                width: 'calc(100% + 1px)',
                left: '-1px',
              },
            },

          [`${componentCls}-view--scroll-y-handle-appearance`]: {
            right: 0,
            width: `calc(100% + ${borderWidth})`,
            borderLeft: `${borderWidth} solid ${borderColor}`,
          },
        },
      },

      // default / inner：每列下沿分割线
      '&.border--default, &.border--inner': {
        [`${componentCls}-view--header-column, ${componentCls}-view--body-column, ${componentCls}-view--footer-column`]:
          {
            backgroundImage: `linear-gradient(${borderColor}, ${borderColor})`,
            backgroundRepeat: 'no-repeat',
            backgroundSize: `100% ${borderWidth}`,
            backgroundPosition: 'right bottom',
          },
      },
      // default / full / inner：表尾上边框
      '&.border--default, &.border--full, &.border--inner': {
        [`${componentCls}-view--footer-wrapper`]: {
          borderTop: `${borderWidth} solid ${borderColor}`,
        },
      },

      // inner：只保留外框下边
      '&.border--inner': {
        [`${componentCls}--border-line`]: {
          borderWidth: '0 0 1px 0',
        },
      },

      // none：不显示边框线
      '&.border--none': {
        [`${componentCls}--border-line`]: {
          display: 'none',
        },
      },
    },
    [`${componentCls}--pager-wrapper`]: {
      paddingTop: '3px',
    },
  };

  const layoutStyle = {
    [`${componentCls}--gantt-container`]: {
      position: 'relative',
      display: 'flex',
      flexDirection: 'row',
      flexGrow: 1,
      overflow: 'hidden',

      // 纵向滚动条出现且对应侧收起时，按钮让出滚动条宽度
      '&.is--scroll-y': {
        '&.sy-pos--right': {
          '&.hide--right': {
            [offsetLeftVar]: scrollbarWidth,
          },
        },

        '&.sy-pos--left': {
          '&.hide--left': {
            [offsetLeftVar]: scrollbarWidth,
          },
        },
      },

      // 左侧表格区收起
      '&.hide--left': {
        [`& > ${componentCls}--table-wrapper`]: {
          width: '0px !important',
          flexShrink: 0,
          flexGrow: 'unset',
        },
      },

      // 左右都展开：表格区固定占比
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

      // 右侧视图区收起
      '&.hide--right': {
        [`& > ${componentCls}--view-wrapper`]: {
          width: '0px !important',
          flexShrink: 0,
          flexGrow: 'unset',
        },
      },

      // 分割条按钮自动隐藏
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

      // 虚拟滚动条自动隐藏
      '&.is--virtual-scrollbar': {
        '&.ov-x--auto-hide': {
          [`&:hover > ${componentCls}--table-wrapper > ${tableCls} > ${tableCls}--render-wrapper > ${tableCls}--layout-wrapper > ${tableCls}-scrollbar > ${tableCls}-scrollbar--track-x`]:
            {
              opacity: 1,
            },

          [`&:hover > ${componentCls}--view-wrapper > ${componentCls}-view > ${componentCls}-view--render-wrapper > ${componentCls}--layout-wrapper > ${componentCls}-scrollbar > ${componentCls}-scrollbar--track-x`]:
            {
              opacity: 1,
            },

          [`& > ${componentCls}--table-wrapper > ${tableCls} > ${tableCls}--render-wrapper > ${tableCls}--layout-wrapper > ${tableCls}-scrollbar > ${tableCls}-scrollbar--track-x`]:
            {
              opacity: 0,
              transition: 'opacity 0.8s',
            },

          [`& > ${componentCls}--view-wrapper > ${componentCls}-view > ${componentCls}-view--render-wrapper > ${componentCls}--layout-wrapper > ${componentCls}-scrollbar > ${componentCls}-scrollbar--track-x`]:
            {
              opacity: 0,
              transition: 'opacity 0.8s',
            },
        },

        '&.ov-y--auto-hide': {
          [`&:hover > ${componentCls}--table-wrapper > ${tableCls} > ${tableCls}--render-wrapper > ${tableCls}--layout-wrapper > ${tableCls}-scrollbar > ${tableCls}-scrollbar--track-y`]:
            {
              opacity: 1,
            },

          [`&:hover > ${componentCls}--view-wrapper > ${componentCls}-view > ${componentCls}-view--render-wrapper > ${componentCls}--layout-wrapper > ${componentCls}-scrollbar > ${componentCls}-scrollbar--track-y`]:
            {
              opacity: 1,
            },

          [`& > ${componentCls}--table-wrapper > ${tableCls} > ${tableCls}--render-wrapper > ${tableCls}--layout-wrapper > ${tableCls}-scrollbar > ${tableCls}-scrollbar--track-y`]:
            {
              opacity: 0,
              transition: 'opacity 0.8s',
            },

          [`& > ${componentCls}--view-wrapper > ${componentCls}-view > ${componentCls}-view--render-wrapper > ${componentCls}--layout-wrapper > ${componentCls}-scrollbar > ${componentCls}-scrollbar--track-y`]:
            {
              opacity: 0,
              transition: 'opacity 0.8s',
            },
        },
      },
    },

    // 分割条本体
    [`${componentCls}--view-split-bar`]: {
      position: 'relative',
      width: 0,
      flexShrink: 0,
      userSelect: 'none',

      '&.is--resize': {
        cursor: 'col-resize',
      },
    },

    // 把手上的按钮组
    [`${componentCls}--view-split-bar-btn-wrapper`]: {
      position: 'absolute',
      width: '100%',
      top: '50%',
      transform: 'translateY(-50%)',
      zIndex: 5,
      pointerEvents: 'none',
    },

    // 分割条上的操作按钮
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
      pointerEvents: 'all',
      cursor: 'pointer',
      userSelect: 'none',
      transition: 'all 0.1s ease-in-out',

      '&:hover': {
        color: '#ffffff',
        backgroundColor: primaryColor,
      },

      '&:active': {
        transform: 'scale(0.9)',
      },

      '&.is--prev': {
        left: `calc(${splitBarActionBtnWidth} * -1 - var(${offsetLeftVar}) - 0.2em)`,
      },

      '&.is--next': {
        right: `calc(${splitBarActionBtnWidth} * -1 - var(${offsetLeftVar}) - 0.2em)`,
      },

      i: {
        fontSize: '0.5em',
      },
    },

    // 布局主体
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

    // 头 / 尾 / 侧栏
    [`${componentCls}--layout-header-wrapper, ${componentCls}--layout-footer-wrapper, ${componentCls}--layout-aside-left-wrapper, ${componentCls}--layout-aside-right-wrapper`]:
      {
        flexShrink: 0,
        overflow: 'auto',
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
      border: `${borderWidth} solid ${borderColor}`,
    },

    // 行高拖拽提示线
    // 行状态
    [`${componentCls}-view--body-row`]: {
      '&.row--pending': {
        [`& > ${componentCls}-view--body-column`]: {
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

      '&.row--stripe': {
        backgroundColor: rowStripedBackgroundColor,
      },

      '&.row--radio': {
        backgroundColor: rowRadioCheckedBackgroundColor,
      },

      '&.row--checked': {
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

        '&.row--radio': {
          backgroundColor: rowHoverRadioCheckedBackgroundColor,
        },

        '&.row--checked': {
          backgroundColor: rowHoverCheckedBackgroundColor,
        },

        '&.row--current': {
          backgroundColor: rowHoverCurrentBackgroundColor,
        },
      },

      '&.row--drag-move': {
        transition: 'transform 0.5s ease',
      },

      '&.row--drag-origin': {
        [`& > ${componentCls}-view--body-column`]: {
          opacity: 0.3,
        },
      },

      // 最后一行只留一半高度的拖拽条
      '&:last-child': {
        [`${componentCls}-view--body-column`]: {
          [`${componentCls}-view-cell--row-resizable`]: {
            height: '0.4em',
            bottom: 0,
          },
        },
      },
    },

    // 虚拟滚动条占位
    [`${componentCls}--layout-wrapper`]: {
      '&.is--virtual-scrollbar.ov-padding': {
        '&.overflow-x': {
          '&.sx-pos--top': {
            [`& > ${componentCls}-view--viewport-wrapper`]: {
              paddingTop: scrollbarHeight,
            },
          },

          '&.sx-pos--bottom': {
            [`& > ${componentCls}-view--viewport-wrapper`]: {
              paddingBottom: scrollbarHeight,
            },
          },
        },

        '&.overflow-y': {
          '&.sy-pos--left': {
            [`& > ${componentCls}-view--viewport-wrapper`]: {
              paddingLeft: scrollbarWidth,
            },
          },

          '&.sy-pos--right': {
            [`& > ${componentCls}-view--viewport-wrapper`]: {
              paddingRight: scrollbarWidth,
            },
          },
        },
      },

      [`& > ${componentCls}-scrollbar`]: {
        position: 'unset',
      },
    },

    // 行高拖拽条
    [`${componentCls}-view--body-column`]: {
      [`${componentCls}-view-cell--row-resizable`]: {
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
    [`${componentCls}-view--chart-now-line`]: {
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

      '&:before': {
        content: '""',
        display: 'block',
        height: '100%',
        borderLeft: `1px dotted ${resizableLineColor}`,
      },
    },

    // 拖拽提示数字容器
    [`${componentCls}--resizable-split-tip-number`]: {
      position: 'absolute',
      top: 0,
      left: 0,
      userSelect: 'none',
      pointerEvents: 'none',
    },

    // 左右两个数字气泡
    [`${componentCls}--resizable-split-number-left, ${componentCls}--resizable-split-number-right`]:
      {
        position: 'absolute',
        padding: '0.25em 0.25em',
        fontSize: '12px',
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
  };

  return [componentStyle, layoutStyle] as CSSInterpolation;
}

import type { CSSInterpolation } from '@arvin-studio/cssinjs';

import type { GanttToken } from './interface';

export function genChartStyle(token: GanttToken): CSSInterpolation {
  const {
    componentCls,
    colorTextDisabled,
    colorSuccess,
    colorInfo,
    colorWarning,
    colorError,
    primaryColor,
    viewBarCriticalPathLineColor,
    viewChartBarHeight,
    viewTaskBarBackgroundColor,
    viewTaskBarBorderRadius,
    viewTaskBarCompletedBackgroundColor,
    viewTaskBarOverviewBackgroundColor,
    viewTaskLineWidth,
  } = token;

  return [
    {
      [`${componentCls}-view--chart-task-wrapper`]: {
        position: 'absolute',
        top: 0,
        left: 0,
        pointerEvents: 'none',
      },

      // 行容器 + 行拖拽状态
      [`${componentCls}-view--chart-row, ${componentCls}-view--chart-subview-row`]:
        {
          position: 'relative',
          width: '100%',
          height: 0,

          [`&.row--drag-move`]: {
            transition: 'transform 0.5s ease',
          },

          [`&.row--drag-origin`]: {
            opacity: 0.3,
          },
        },

      [`${componentCls}-view--chart-row`]: {
        // 关键路径
        [`&.is--critical`]: {
          [`& > ${componentCls}-view--chart-bar`]: {
            [`${componentCls}-view--chart-bar-content-wrapper`]: {
              border: `${viewTaskLineWidth}px solid ${viewBarCriticalPathLineColor}`,
            },
          },

          [`& > ${componentCls}-view--chart-custom-bar`]: {
            [`${componentCls}-view--chart-custom-bar-content-wrapper`]: {
              border: `${viewTaskLineWidth}px solid ${viewBarCriticalPathLineColor}`,
            },
          },
        },

        [`&.row--pending`]: {
          [`${componentCls}-view--chart-bar`]: {
            color: colorTextDisabled,
            opacity: 0.5,
            textDecoration: 'line-through',
          },
        },

        [`&.is--round`]: {
          [`& > ${componentCls}-view--chart-bar, & > ${componentCls}-view--chart-custom-bar`]:
            {
              borderRadius: viewTaskBarBorderRadius,

              [`${componentCls}-view--chart-bar-content-wrapper, ${componentCls}-view--chart-custom-bar-content-wrapper`]:
                {
                  borderRadius: viewTaskBarBorderRadius,
                },

              [`&:hover`]: {
                [`&::after`]: {
                  borderRadius: viewTaskBarBorderRadius,
                },
              },
            },
        },

        [`& > ${componentCls}-view--chart-bar, & > ${componentCls}-view--chart-custom-bar`]:
          {
            [`&.is--default`]: {
              color: '#ffffff',
              backgroundColor: viewTaskBarBackgroundColor,
            },
          },
      },

      [`${componentCls}-view--chart-subview-row`]: {
        [`&.row--pending`]: {
          [`${componentCls}-view--chart-subview-bar, ${componentCls}-view--chart-subview-custom-bar`]:
            {
              color: colorTextDisabled,
              opacity: 0.5,
              textDecoration: 'line-through',
            },
        },

        [`&.is--round`]: {
          [`& > ${componentCls}-view--chart-subview-bar, & > ${componentCls}-view--chart-subview-custom-bar`]:
            {
              borderRadius: viewTaskBarBorderRadius,

              [`${componentCls}-view--chart-subview-bar-content-wrapper, ${componentCls}-view--chart-subview-custom-bar-content-wrapper`]:
                {
                  borderRadius: viewTaskBarBorderRadius,
                },

              [`&:hover`]: {
                [`&::after`]: {
                  borderRadius: viewTaskBarBorderRadius,
                },
              },
            },
        },

        [`& > ${componentCls}-view--chart-subview-bar, & > ${componentCls}-view--chart-subview-custom-bar`]:
          {
            [`&.is--subview`]: {
              color: '#ffffff',
              backgroundColor: viewTaskBarOverviewBackgroundColor,
            },

            [`&.is--default`]: {
              color: '#ffffff',
              backgroundColor: viewTaskBarBackgroundColor,
            },
          },
      },

      [`${componentCls}-view--chart-subview-wrapper`]: {
        [`&.is--overview`]: {
          [`& > ${componentCls}-view--chart-subview-row`]: {
            [`${componentCls}-view--chart-subview-bar`]: {
              color: '#ffffff',
              backgroundColor: viewTaskBarOverviewBackgroundColor,
            },
          },
        },
      },

      // 任务条主体
      [`${componentCls}-view--chart-bar, ${componentCls}-view--chart-custom-bar, ${componentCls}-view--chart-subview-bar, ${componentCls}-view--chart-subview-custom-bar`]:
        {
          display: 'flex',
          flexDirection: 'row',
          position: 'absolute',
          top: '50%',
          left: 0,
          transform: 'translateY(-50%)',
          pointerEvents: 'all',
          alignItems: 'center',

          [`&.is--default`]: {
            [`&:hover`]: {
              [`&::after`]: {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundColor: 'rgba(0, 0, 0, 0.1)',
                pointerEvents: 'none',
              },
            },
          },

          [`&.is--milestone`]: {
            whiteSpace: 'nowrap',
          },
        },

      // 进度条内容区
      [`${componentCls}-view--chart-bar-content-wrapper, ${componentCls}-view--chart-subview-bar-content-wrapper`]:
        {
          width: '100%',
          height: viewChartBarHeight,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          overflow: 'hidden',
        },

      // 自定义条内容区
      [`${componentCls}-view--chart-custom-bar-content-wrapper, ${componentCls}-view--chart-subview-custom-bar-content-wrapper`]:
        {
          width: '100%',
          minHeight: viewChartBarHeight,
          overflow: 'hidden',
        },

      // 进度
      [`${componentCls}-view--chart-progress`]: {
        flexShrink: 0,
        width: 0,
        height: '100%',
        textAlign: 'left',
        backgroundColor: viewTaskBarCompletedBackgroundColor,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      },

      // 任务文字
      [`${componentCls}-view--chart-content`]: {
        position: 'absolute',
        width: '100%',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        fontSize: '0.9em',
        padding: '0 0.6em',
      },

      // 里程碑
      [`${componentCls}-view--chart-milestone-wrapper`]: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
      },

      [`${componentCls}-view--chart-milestone-icon`]: {
        flexShrink: 0,
        padding: '0 0.3em',
        color: primaryColor,
        [`&.theme--primary`]: { color: primaryColor },
        [`&.theme--success`]: { color: colorSuccess },
        [`&.theme--info`]: { color: colorInfo },
        [`&.theme--warning`]: { color: colorWarning },
        [`&.theme--danger`]: { color: colorError },
        [`&.theme--error`]: { color: colorError },
        [`i`]: {
          display: 'inline-block',
        },
      },

      [`${componentCls}-view--chart-milestone-content`]: {
        flexGrow: 1,
      },
    },
  ] as CSSInterpolation;
}

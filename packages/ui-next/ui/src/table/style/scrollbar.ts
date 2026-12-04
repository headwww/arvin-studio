import type { CSSInterpolation } from '@arvin-studio/cssinjs';

import type { TableToken } from './interface';

import { genCssVar } from '../../theme/util/genStyleUtils';

export function genScrollbarStyle(token: TableToken): CSSInterpolation {
  const { asCls, componentCls, scrollbarWidth, scrollbarHeight, borderRadius } =
    token;

  const [varName, varRef] = genCssVar(asCls, 'table');

  return [
    {
      /* 滚动条 */
      [`${componentCls}-scrollbar`]: {
        position: 'relative',

        // 尺寸与配色（对应 --vxe-ui-scrollbar-*）
        [varName('scrollbar-y-width')]: `${scrollbarWidth}`,
        [varName('scrollbar-x-height')]: `${scrollbarHeight}`,
        [varName('scrollbar-overlay-y-width')]: '4px',
        [varName('scrollbar-overlay-x-height')]: '4px',
        [varName('scrollbar-overlay-action-y-width')]: '12px',
        [varName('scrollbar-overlay-action-x-height')]: '12px',
        [varName('scrollbar-current-y-width')]: varRef('scrollbar-y-width'),
        [varName('scrollbar-current-x-height')]: varRef('scrollbar-x-height'),
        [varName('scrollbar-track-background-color')]: 'transparent',
        [varName('scrollbar-track-padding')]: '0',
        [varName('scrollbar-thumb-border-radius')]: `${borderRadius}`,
        [varName('scrollbar-thumb-background-color')]: 'rgba(0, 0, 0, 0.4)',
        [varName('scrollbar-thumb-hover-background-color')]:
          'rgba(0, 0, 0, 0.5)',
        [varName('scrollbar-thumb-active-background-color')]:
          'rgba(0, 0, 0, 0.6)',

        [`&.is--virtual > ${componentCls}-scrollbar--view`]: {
          scrollbarWidth: 'none',
          '-ms-overflow-style': 'none',

          '&::-webkit-scrollbar': {
            display: 'none',
          },
        },

        [`&.is--virtual.ov-x--auto-hide`]: {
          [`&:hover > ${componentCls}-scrollbar--track-x`]: {
            opacity: 1,
          },

          [`& > ${componentCls}-scrollbar--track-x`]: {
            opacity: 0,
            transition: 'opacity 0.8s ease-in-out',
          },
        },

        [`&.is--virtual.ov-y--auto-hide`]: {
          [`&:hover > ${componentCls}-scrollbar--track-y`]: {
            opacity: 1,
          },

          [`& > ${componentCls}-scrollbar--track-y`]: {
            opacity: 0,
            transition: 'opacity 0.8s ease-in-out',
          },
        },

        [`&.is--native > ${componentCls}-scrollbar--view::-webkit-scrollbar`]: {
          width: varRef('scrollbar-current-y-width'),
          height: varRef('scrollbar-current-x-height'),
        },

        [`&.is--native > ${componentCls}-scrollbar--view::-webkit-scrollbar-thumb`]:
          {
            borderRadius: varRef('scrollbar-thumb-border-radius'),
            backgroundColor: varRef('scrollbar-thumb-background-color'),

            '&:hover': {
              backgroundColor: varRef('scrollbar-thumb-hover-background-color'),
            },

            '&:active': {
              backgroundColor: varRef(
                'scrollbar-thumb-active-background-color',
              ),
            },
          },

        [`&.ov-x--hidden > ${componentCls}-scrollbar--view`]: {
          overflowX: 'hidden',
        },

        [`&.ov-y--hidden > ${componentCls}-scrollbar--view`]: {
          overflowY: 'hidden',
        },

        [`${componentCls}-scrollbar--view`]: {
          height: '100%',
          width: '100%',
          overflowX: 'auto',
          overflowY: 'auto',
        },

        [`${componentCls}-scrollbar--track-x, ${componentCls}-scrollbar--track-y`]:
          {
            display: 'none',
            position: 'absolute',
            backgroundColor: varRef('scrollbar-track-background-color'),
            overflow: 'hidden',
            userSelect: 'none',
          },

        [`&.overflow-x > ${componentCls}-scrollbar--track-x`]: {
          display: 'block',
        },

        [`&.overflow-y > ${componentCls}-scrollbar--track-y`]: {
          display: 'block',
        },

        [`${componentCls}-scrollbar--track-x`]: {
          width: '100%',
          left: 0,
          height: varRef('scrollbar-current-x-height'),
          padding: `${varRef('scrollbar-track-padding')} 0`,
        },

        [`${componentCls}-scrollbar--track-y`]: {
          height: '100%',
          top: 0,
          width: varRef('scrollbar-current-y-width'),
          padding: `0 ${varRef('scrollbar-track-padding')}`,
        },

        [`&.sx-pos--top > ${componentCls}-scrollbar--track-x`]: {
          top: 0,
        },

        [`&.sx-pos--bottom > ${componentCls}-scrollbar--track-x`]: {
          bottom: 0,
        },

        [`&.sy-pos--left > ${componentCls}-scrollbar--track-y`]: {
          left: 0,
        },

        [`&.sy-pos--right > ${componentCls}-scrollbar--track-y`]: {
          right: 0,
        },

        // 横竖都在：让出角落
        [`&.overflow-x.overflow-y > ${componentCls}-scrollbar--track-x`]: {
          width: `calc(100% - ${varRef('scrollbar-current-x-height')})`,
        },

        [`&.overflow-x.overflow-y > ${componentCls}-scrollbar--track-y`]: {
          height: `calc(100% - ${varRef('scrollbar-current-y-width')})`,
        },

        [`&.overflow-x.overflow-y.sx-pos--top.sy-pos--left > ${componentCls}-scrollbar--track-y,
        &.overflow-x.overflow-y.sx-pos--top.sy-pos--right > ${componentCls}-scrollbar--track-y`]:
          {
            top: varRef('scrollbar-current-x-height'),
          },

        [`&.overflow-x.overflow-y.sy-pos--left.sx-pos--top > ${componentCls}-scrollbar--track-x,
        &.overflow-x.overflow-y.sy-pos--left.sx-pos--bottom > ${componentCls}-scrollbar--track-x`]:
          {
            left: varRef('scrollbar-current-y-width'),
          },

        [`&.is--fluent-overlay`]: {
          [varName('scrollbar-current-y-width')]: varRef(
            'scrollbar-overlay-y-width',
          ),
          [varName('scrollbar-current-x-height')]: varRef(
            'scrollbar-overlay-x-height',
          ),

          [`& > ${componentCls}-scrollbar--track-x,
          & > ${componentCls}-scrollbar--track-y`]: {
            '&:hover': {
              [varName('scrollbar-current-y-width')]: varRef(
                'scrollbar-overlay-action-y-width',
              ),
              [varName('scrollbar-current-x-height')]: varRef(
                'scrollbar-overlay-action-x-height',
              ),
            },
          },
        },

        [`&.is--default-mode`]: {
          [varName('scrollbar-current-y-width')]: varRef('scrollbar-y-width'),
          [varName('scrollbar-current-x-height')]: varRef('scrollbar-x-height'),
        },

        [`&.is--padding.overflow-x.sx-pos--top`]: {
          paddingTop: varRef('scrollbar-current-x-height'),
        },

        [`&.is--padding.overflow-x.sx-pos--bottom`]: {
          paddingBottom: varRef('scrollbar-current-x-height'),
        },

        [`&.is--padding.overflow-y.sy-pos--left`]: {
          paddingLeft: varRef('scrollbar-current-y-width'),
        },

        [`&.is--padding.overflow-y.sy-pos--right`]: {
          paddingRight: varRef('scrollbar-current-y-width'),
        },

        [`${componentCls}-scrollbar--thumb-y`]: {
          width: '100%',
        },

        [`${componentCls}-scrollbar--thumb-x`]: {
          height: '100%',
        },

        [`${componentCls}-scrollbar--thumb-x, ${componentCls}-scrollbar--thumb-y`]:
          {
            borderRadius: varRef('scrollbar-thumb-border-radius'),
            backgroundColor: varRef('scrollbar-thumb-background-color'),

            '&:hover': {
              backgroundColor: varRef('scrollbar-thumb-hover-background-color'),
            },

            '&:active': {
              backgroundColor: varRef(
                'scrollbar-thumb-active-background-color',
              ),
            },
          },

        // 主题色
        [`&.theme--light`]: {
          [varName('scrollbar-thumb-background-color')]: 'rgba(0, 0, 0, 0.4)',
          [varName('scrollbar-thumb-hover-background-color')]:
            'rgba(0, 0, 0, 0.5)',
          [varName('scrollbar-thumb-active-background-color')]:
            'rgba(0, 0, 0, 0.6)',
        },

        [`&.theme--dark`]: {
          [varName('scrollbar-thumb-background-color')]:
            'rgba(255, 255, 255, 0.4)',
          [varName('scrollbar-thumb-hover-background-color')]:
            'rgba(255, 255, 255, 0.5)',
          [varName('scrollbar-thumb-active-background-color')]:
            'rgba(255, 255, 255, 0.6)',
        },
      },
    },
  ];
}

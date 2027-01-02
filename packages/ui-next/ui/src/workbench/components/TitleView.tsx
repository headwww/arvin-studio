import type { Component, PropType, VNode } from 'vue';

import { defineComponent } from 'vue';

import { useComponentBaseConfig } from '../../config-provider/context';
import { createContent } from '../core/utils';

export type TitleContent = Component | string | VNode;

export interface TitleViewProps {
  focused?: boolean;
  icon?: TitleContent;
  mode?: 'icon-only' | 'inline' | 'stacked';
  size?: 'large' | 'middle' | 'small';
  state?: 'active' | 'disabled' | 'error' | 'idle';
  title?: TitleContent;
}

export default defineComponent({
  name: 'WorkbenchTitleView',
  props: {
    icon: [String, Object, Function] as PropType<TitleContent>,
    title: [String, Object, Function] as PropType<TitleContent>,
    mode: {
      type: String as PropType<'icon-only' | 'inline' | 'stacked'>,
      default: 'icon-only',
    },
    state: {
      type: String as PropType<'active' | 'disabled' | 'error' | 'idle'>,
      default: 'idle',
    },
    focused: {
      type: Boolean,
      default: false,
    },
    size: {
      type: String as PropType<'large' | 'middle' | 'small'>,
      default: 'middle',
    },
  },
  emits: ['click'],
  setup(props, { emit }) {
    const { prefixCls } = useComponentBaseConfig('workbench');

    return () => {
      const { icon, title, mode, state, size, focused } = props;
      const iconNode = icon ? createContent(icon) : null;
      const titleNode = title ? createContent(title) : null;
      const classes = [
        `${prefixCls.value}-title`,
        `${prefixCls.value}-title--${mode}`,
        `${prefixCls.value}-title--${state}`,
        `${prefixCls.value}-title--${size}`,
        focused && `${prefixCls.value}-title--focused`,
      ]
        .filter(Boolean)
        .join(' ');

      return (
        <span
          aria-disabled={state === 'disabled' ? 'true' : undefined}
          class={classes}
          onClick={(event) => emit('click', event)}
          role="button"
        >
          <span class={`${prefixCls.value}-title__icon`}>{iconNode}</span>
          <span class={`${prefixCls.value}-title__label`}>{titleNode}</span>
        </span>
      );
    };
  },
});

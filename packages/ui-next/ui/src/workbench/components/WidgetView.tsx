import type { PropType } from 'vue';

import type { IWidget } from '../core/widget';

import { defineComponent, h, onErrorCaptured, ref } from 'vue';

import { useComponentBaseConfig } from '../../config-provider/context';
import useLocale from '../../locale/useLocale';
import Tooltip from '../../tooltip';
import { workbenchEnUS } from '../locale';
import TitleView from './TitleView';

export const WidgetView = defineComponent({
  name: 'WorkbenchWidgetView',
  inheritAttrs: false,
  props: {
    widget: Object as PropType<IWidget>,
  },
  setup(props) {
    const { prefixCls } = useComponentBaseConfig('workbench');
    const [locale] = useLocale('Workbench', workbenchEnUS);
    const hasError = ref(false);
    const errorMessage = ref('');

    onErrorCaptured((error: Error) => {
      hasError.value = true;
      errorMessage.value = error.message;
      // oxlint-disable-next-line no-console
      console.error(
        `[Workbench] Widget "${props.widget?.name}" crashed:`,
        error,
      );
      return false;
    });

    return () => {
      const { widget } = props;
      if (hasError.value) {
        const fallback = widget?.config.props?.errorFallback;
        if (fallback) {
          return h(fallback as any, { error: errorMessage.value, widget });
        }
        const template =
          locale?.value?.widgetError ?? workbenchEnUS.widgetError!;
        const message = template.replace('{name}', widget?.name ?? '');
        return (
          <div class={`${prefixCls.value}-widget-error`}>
            <span>{message}</span>
            <pre>{errorMessage.value}</pre>
          </div>
        );
      }
      return widget?.renderBody() ?? null;
    };
  },
});

export const WidgetTitleView = defineComponent({
  name: 'WorkbenchWidgetTitleView',
  inheritAttrs: false,
  props: {
    widget: Object as PropType<IWidget>,
  },
  setup(props) {
    const { prefixCls } = useComponentBaseConfig('workbench');

    const handleClick = () => {
      const { widget } = props;
      if (widget) widget.container?.toggleActive(widget.name);
    };

    return () => {
      const { widget } = props;
      if (!widget) return null;
      const title = widget.config.props?.title;
      const tooltipTitle = typeof title === 'string' ? title : widget.name;

      return (
        <div class={`${prefixCls.value}-title-view`}>
          <Tooltip mouseEnterDelay={0.5} placement="right" title={tooltipTitle}>
            <TitleView
              focused={widget.focused.value}
              icon={widget.config.props?.icon}
              onClick={handleClick}
              state={widget.active.value ? 'active' : 'idle'}
              title={title}
            />
          </Tooltip>
        </div>
      );
    };
  },
});

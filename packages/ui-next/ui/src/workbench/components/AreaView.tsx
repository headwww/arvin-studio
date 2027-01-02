import type { PropType } from 'vue';

import type { IWidget } from '../core/widget';
import type { WorkbenchArea } from '../types';

import { defineComponent, Fragment } from 'vue';

import { useComponentBaseConfig } from '../../config-provider/context';

const sideAreaClass: Partial<Record<WorkbenchArea, string>> = {
  leftTopArea: 'left-top-area',
  leftBottomArea: 'left-bottom-area',
  rightTopArea: 'right-top-area',
  rightBottomArea: 'right-bottom-area',
  bottomLeftArea: 'bottom-left-area',
  bottomRightArea: 'bottom-right-area',
};

function sortWidgets(widgets: IWidget[]) {
  return widgets.toSorted(
    (a, b) => ((a.config as any).index ?? 0) - ((b.config as any).index ?? 0),
  );
}

export const SideAreaView = defineComponent({
  name: 'WorkbenchSideAreaView',
  props: {
    area: { type: String as PropType<WorkbenchArea>, required: true },
    widgets: { type: Array as PropType<IWidget[]>, default: () => [] },
  },
  setup(props) {
    const { prefixCls } = useComponentBaseConfig('workbench');

    return () => {
      if (props.widgets.length === 0) return null;
      const suffix = sideAreaClass[props.area] ?? 'side-area';
      return (
        <div class={`${prefixCls.value}-${suffix}`}>
          {sortWidgets(props.widgets).map((widget) => widget.renderTitle())}
        </div>
      );
    };
  },
});

export const HorizontalAreaView = defineComponent({
  name: 'WorkbenchHorizontalAreaView',
  props: {
    area: { type: String as PropType<WorkbenchArea>, required: true },
    widgets: { type: Array as PropType<IWidget[]>, default: () => [] },
  },
  setup(props) {
    const { prefixCls } = useComponentBaseConfig('workbench');

    return () => {
      const left: any[] = [];
      const center: any[] = [];
      const right: any[] = [];

      sortWidgets(props.widgets).forEach((widget) => {
        const content = (
          <Fragment key={`${props.area}-${widget.name}`}>
            {widget.renderContent()}
          </Fragment>
        );
        if (widget.align === 'left') left.push(content);
        else if (widget.align === 'center') center.push(content);
        else right.push(content);
      });

      const suffix = props.area === 'topArea' ? 'top-area' : 'bottom-area';
      const toolbar = props.area === 'topArea' ? 'toolbar-' : '';
      return (
        <div class={`${prefixCls.value}-${suffix}`}>
          <div class={`${prefixCls.value}-${suffix}__${toolbar}left`}>
            {left}
          </div>
          <div class={`${prefixCls.value}-${suffix}__${toolbar}center`}>
            {center}
          </div>
          <div class={`${prefixCls.value}-${suffix}__${toolbar}right`}>
            {right}
          </div>
        </div>
      );
    };
  },
});

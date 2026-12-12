import type { Ref } from 'vue';

import type { AsGanttConstructor, AsGanttPrivateMethods } from './types/gantt';
import type {
  AsGanttViewConstructor,
  AsGanttViewPrivateMethods,
} from './types/gantt-view';

import { defineComponent, inject, onMounted, onUnmounted, ref } from 'vue';

const sourceType = 'gantt';
const viewType = 'footer';

export default defineComponent({
  name: 'AsGanttViewFooter',
  setup() {
    const $asGantt = inject(
      '$asGantt',
      {} as AsGanttConstructor & AsGanttPrivateMethods,
    );
    const $asGanttView = inject(
      '$asGanttView',
      {} as AsGanttViewConstructor & AsGanttViewPrivateMethods,
    );

    const { internalData } = $asGanttView;

    const refElem = ref() as Ref<HTMLDivElement>;
    const refFooterScroll = ref() as Ref<HTMLDivElement>;

    const handleContextmenu = (evnt: MouseEvent) => {
      // TODO 甘特图右键菜单暂未移植，待 $asGantt 提供该方法后生效
      $asGantt.handleTaskFooterContextmenuEvent?.(evnt, {
        source: sourceType,
        type: viewType,
        $rowIndex: -1,
      });
    };

    const renderVN = () => {
      const prefixCls = $asGantt.prefixCls.value;

      return (
        <div
          class={`${prefixCls}-view--footer-wrapper`}
          onContextmenu={handleContextmenu}
          ref={refElem}
        >
          <div
            class={`${prefixCls}-view--footer-inner-wrapper`}
            ref={refFooterScroll}
          ></div>
        </div>
      );
    };

    onMounted(() => {
      const { elemStore } = internalData;
      const prefix = 'main-footer-';
      elemStore[`${prefix}wrapper`] = refElem;
      elemStore[`${prefix}scroll`] = refFooterScroll;
    });

    onUnmounted(() => {
      const { elemStore } = internalData;
      const prefix = 'main-footer-';
      elemStore[`${prefix}wrapper`] = null;
      elemStore[`${prefix}scroll`] = null;
    });

    return renderVN;
  },
});

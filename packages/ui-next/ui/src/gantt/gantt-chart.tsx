import type { AsGanttConstructor } from './types/gantt';

import { defineComponent, inject } from 'vue';

/**
 * 甘特图任务条、进度、依赖线图层。
 *
 * TODO 具体任务条渲染与交互待移植，当前仅保留 body 中的挂载位置。
 */
export default defineComponent({
  name: 'AsGanttViewChart',
  setup() {
    const $asGantt = inject('$asGantt', {} as AsGanttConstructor);

    return () => (
      <div class={`${$asGantt.prefixCls.value}-view--chart-wrapper`}></div>
    );
  },
});

import type { Ref } from 'vue';

import type { AsGanttConstructor, AsGanttPrivateMethods } from './types/gantt';
import type {
  AsGanttViewConstructor,
  AsGanttViewPrivateMethods,
} from './types/gantt-view';

import { defineComponent, inject, ref } from 'vue';

import { isEnableConf } from '../table/util';

/**
 * 甘特图任务条、进度、依赖线图层。
 *
 * TODO 具体任务条渲染与交互待移植，当前仅保留 body 中的挂载位置。
 */
export default defineComponent({
  name: 'AsGanttViewChart',
  setup() {
    const $asGantt = inject(
      '$asGantt',
      {} as AsGanttConstructor & AsGanttPrivateMethods,
    );
    const $asGanttView = inject(
      '$asGanttView',
      {} as AsGanttViewConstructor & AsGanttViewPrivateMethods,
    );

    const {
      props: ganttProps,
      context: ganttContext,
      reactData: ganttReactData,
      internalData: ganttInternalData,
      prefixCls,
    } = $asGantt;

    const {
      reactData: ganttViewReactData,
      internalData: ganttViewInternalData,
    } = $asGanttView;

    const {
      computeProgressField,
      computeTitleField,
      computeTypeField,
      computeTaskBarOpts,
      computeScaleUnit,
      computeTaskLinkOpts,
      computeTaskBarMilestoneOpts,
      computeTaskBarSubviewOpts,
    } = $asGantt.getComputeMaps();

    const { computeNowLineLeft } = $asGanttView.getComputeMaps();

    const refElem = ref<HTMLDivElement>();
    const refTaskWrapperElem = ref() as Ref<HTMLDivElement>;
    const refChartBeforeWrapperElem = ref() as Ref<HTMLDivElement>;
    const refChartAfterWrapperElem = ref() as Ref<HTMLDivElement>;
    const refNowLineElem = ref() as Ref<HTMLDivElement>;

    const renderVN = () => {
      const $asTable = ganttViewInternalData.asTable;
      const { dragLinkFromStore } = ganttReactData;
      const nowLineLeft = computeNowLineLeft.value;
      const taskLinkOpts = computeTaskLinkOpts.value;
      const { isCurrent, isHover } = taskLinkOpts;
      const { slots: ganttSlots } = ganttContext;
      const taskNowLineSlot =
        ganttSlots.taskNowLine || ganttSlots['task-now-line'];

      return (
        <div
          class={[
            `${prefixCls.value}-view--chart-wrapper`,
            {
              'is--cl-drag': dragLinkFromStore.rowid,
            },
          ]}
          ref={refElem}
        >
          {nowLineLeft > 0 && (
            <div
              class={`${prefixCls.value}-view--chart-now-line`}
              ref={refNowLineElem}
              style={{
                left: `${nowLineLeft}px`,
              }}
            >
              {taskNowLineSlot ? taskNowLineSlot({}) : []}
            </div>
          )}
          {!!$asGantt.renderGanttTaskChartBefores && (
            <div
              class={[
                `${prefixCls.value}-view--chart-before-wrapper`,
                {
                  'link--current': isCurrent,
                  'link--hover': isHover,
                },
              ]}
              ref={refChartBeforeWrapperElem}
            >
              {$asTable && isEnableConf(taskLinkOpts)
                ? $asGantt.renderGanttTaskChartBefores()
                : []}
            </div>
          )}
        </div>
      );
    };

    return renderVN;
  },
});

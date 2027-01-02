import type { PropType } from 'vue';

import type { WorkbenchController } from './core/skeleton';

import { defineComponent } from 'vue';

import { useComponentBaseConfig } from '../config-provider/context';
import SkeletonView from './components/SkeletonView';
import useStyle from './style';

export interface WorkbenchProps {
  /** Controller returned by `useWorkbench()`. */
  controller: WorkbenchController;
  prefixCls?: string;
  rootClass?: string;
}

export const Workbench = defineComponent({
  name: 'Workbench',
  props: {
    controller: {
      type: Object as PropType<WorkbenchController>,
      required: true,
    },
    prefixCls: { type: String },
    rootClass: { type: String },
  },
  setup(props) {
    const {
      prefixCls,
      class: contextClass,
      style: contextStyle,
    } = useComponentBaseConfig('workbench', props);
    const [hashId, cssVarCls] = useStyle(prefixCls);

    return () => (
      <div
        class={[
          prefixCls.value,
          hashId.value,
          cssVarCls.value,
          contextClass?.value,
          props.rootClass,
        ]}
        style={contextStyle?.value}
      >
        <div class={`${prefixCls.value}-glow`} />
        <div class={`${prefixCls.value}-layered`}>
          <SkeletonView skeleton={props.controller} />
        </div>
      </div>
    );
  },
});

export default Workbench;

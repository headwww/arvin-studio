import type { PropType } from 'vue';

import type { IArea } from '../core/area';
import type { ISkeleton } from '../core/skeleton';
import type { IWidget } from '../core/widget';

import { defineComponent } from 'vue';

import { useComponentBaseConfig } from '../../config-provider/context';
import { HorizontalAreaView, SideAreaView } from './AreaView';
import CenterAreaView from './CenterAreaView';

function areaWidgets(area: IArea<any, IWidget> | undefined) {
  return area?.container.items.value ?? [];
}

export const SkeletonView = defineComponent({
  name: 'WorkbenchSkeletonView',
  props: {
    skeleton: { type: Object as PropType<ISkeleton>, required: true },
  },
  setup(props) {
    const { prefixCls } = useComponentBaseConfig('workbench');

    return () => {
      const sk = props.skeleton;
      const leftTop = areaWidgets(sk.leftTopArea);
      const leftBottom = areaWidgets(sk.leftBottomArea);
      const rightTop = areaWidgets(sk.rightTopArea);
      const rightBottom = areaWidgets(sk.rightBottomArea);
      const showLeftSeparator = leftTop.length > 0 && leftBottom.length > 0;
      const showRightSeparator = rightTop.length > 0 && rightBottom.length > 0;

      return (
        <div class={`${prefixCls.value}-skeleton`}>
          <HorizontalAreaView
            area="topArea"
            widgets={areaWidgets(sk.topArea)}
          />
          <div class={`${prefixCls.value}-skeleton__body`}>
            <div class={`${prefixCls.value}-skeleton__stripe`}>
              <div class={`${prefixCls.value}-skeleton__stripe-top`}>
                <SideAreaView area="leftTopArea" widgets={leftTop} />
                {showLeftSeparator && (
                  <div
                    class={`${prefixCls.value}-skeleton__stripe-separator`}
                  />
                )}
                <SideAreaView area="leftBottomArea" widgets={leftBottom} />
              </div>
              <SideAreaView
                area="bottomLeftArea"
                widgets={areaWidgets(sk.bottomLeftArea)}
              />
            </div>
            <div class={`${prefixCls.value}-skeleton__center`}>
              <CenterAreaView centerArea={sk.centerArea} skeleton={sk} />
            </div>
            <div class={`${prefixCls.value}-skeleton__stripe`}>
              <div class={`${prefixCls.value}-skeleton__stripe-top`}>
                <SideAreaView area="rightTopArea" widgets={rightTop} />
                {showRightSeparator && (
                  <div
                    class={`${prefixCls.value}-skeleton__stripe-separator`}
                  />
                )}
                <SideAreaView area="rightBottomArea" widgets={rightBottom} />
              </div>
              <SideAreaView
                area="bottomRightArea"
                widgets={areaWidgets(sk.bottomRightArea)}
              />
            </div>
          </div>
          <HorizontalAreaView
            area="bottomArea"
            widgets={areaWidgets(sk.bottomArea)}
          />
        </div>
      );
    };
  },
});

export default SkeletonView;

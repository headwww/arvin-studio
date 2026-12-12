import type {
  AsGanttViewConstructor,
  AsGanttViewPrivateMethods,
  GanttViewInternalData,
  GanttViewReactData,
} from './types/gantt-view';

import { defineComponent, provide } from 'vue';

function createInternalData(): GanttViewInternalData {
  return {
    elemStore: {},
    todayDateMaps: {},
    visibleColumn: [],
    xeTable: null,
    thumbDragOffset: 0,
    yThumbTop: 0,
    xThumbLeft: 0,
    lastScrollTop: 0,
    lastScrollLeft: 0,
  };
}

function createReactData(): GanttViewReactData {
  return {
    headerGroups: [],
    scrollYLoad: false,
    tableColumn: [],
    tableData: [],
    viewCellWidth: 0,
  };
}

export default defineComponent({
  name: 'GanttView',
  setup() {
    const internalData = createInternalData();
    const reactData = createReactData();

    const $asGanttView = {
      internalData,
      reactData,
      triggerBodyScrollEvent: () => {},
      triggerHeaderScrollEvent: () => {},
    } as unknown as AsGanttViewConstructor & AsGanttViewPrivateMethods;
    provide('$asGanttView', $asGanttView);

    return () => {
      return <div></div>;
    };
  },
});

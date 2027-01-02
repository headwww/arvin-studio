import type { Ref } from 'vue';

import type {
  CenterWidgetConfig,
  InteractionWidgetConfig,
  PanelWidgetConfig,
  SkeletonConfig,
  SkeletonState,
  ViewMode,
  WorkbenchOptions,
} from '../types';
import type { IArea } from './area';
import type { WorkbenchEventBus } from './event';
import type { IWidget } from './widget';
import type { IWidgetContainer, WidgetItem } from './widget-container';

import { ref } from 'vue';

import {
  WORKBENCH_DEFAULT_BOTTOM_HEIGHT,
  WORKBENCH_DEFAULT_LEFT_WIDTH,
  WORKBENCH_DEFAULT_RIGHT_WIDTH,
  WORKBENCH_DEFAULT_SPLIT_RATIO,
  WORKBENCH_STATE_DEBOUNCE,
} from '../constants';
import { useArea } from './area';
import { createWorkbenchEventBus } from './event';
import { FocusTracker } from './focus-tracker';
import { isWidget, useWidget } from './widget';
import { useWidgetContainer } from './widget-container';

export interface ISkeleton {
  add(widget: SkeletonConfig, extraConfig?: Record<string, any>): void;
  blur(): void;
  bottomArea: IArea<InteractionWidgetConfig, IWidget>;
  bottomHeight: Ref<number>;
  bottomLeftArea: IArea<PanelWidgetConfig, IWidget>;
  bottomRightArea: IArea<PanelWidgetConfig, IWidget>;
  bottomSplitRatio: Ref<number>;
  centerArea: IArea<CenterWidgetConfig, IWidget>;
  createContainer<
    T extends IWidget = IWidget,
    G extends WidgetItem = SkeletonConfig,
  >(
    name: string,
    handle: (item: G | T, container: IWidgetContainer<T, G | T>) => T,
  ): IWidgetContainer<T, G | T>;
  dispose(): void;
  event: WorkbenchEventBus;
  focus(id: string): void;
  focusedId: Ref<null | string>;
  focusTracker: FocusTracker;
  getState(): SkeletonState;
  initialState?: Partial<SkeletonState>;
  leftBottomArea: IArea<PanelWidgetConfig, IWidget>;
  leftSplitRatio: Ref<number>;

  leftTopArea: IArea<PanelWidgetConfig, IWidget>;
  leftWidth: Ref<number>;
  notifyStateChange(debounce?: boolean): void;
  registerCleanup(fn: () => void): () => void;
  rightBottomArea: IArea<PanelWidgetConfig, IWidget>;
  rightSplitRatio: Ref<number>;
  rightTopArea: IArea<PanelWidgetConfig, IWidget>;
  rightWidth: Ref<number>;

  toggleFocus(id: string): void;
  topArea: IArea<InteractionWidgetConfig, IWidget>;
  widgets: IWidget[];
}

export type WorkbenchController = ISkeleton;

export function useSkeleton(options?: WorkbenchOptions): ISkeleton {
  const { initialState } = options || {};
  const widgets: IWidget[] = [];
  const self = {} as ISkeleton;
  const containers = new Map<string, IWidgetContainer<any, any>>();

  const leftWidth = ref(
    initialState?.leftWidth ?? WORKBENCH_DEFAULT_LEFT_WIDTH,
  );
  const rightWidth = ref(
    initialState?.rightWidth ?? WORKBENCH_DEFAULT_RIGHT_WIDTH,
  );
  const bottomHeight = ref(
    initialState?.bottomHeight ?? WORKBENCH_DEFAULT_BOTTOM_HEIGHT,
  );
  const leftSplitRatio = ref(
    initialState?.leftSplitRatio ?? WORKBENCH_DEFAULT_SPLIT_RATIO,
  );
  const rightSplitRatio = ref(
    initialState?.rightSplitRatio ?? WORKBENCH_DEFAULT_SPLIT_RATIO,
  );
  const bottomSplitRatio = ref(
    initialState?.bottomSplitRatio ?? WORKBENCH_DEFAULT_SPLIT_RATIO,
  );

  const focusTracker = new FocusTracker();
  const event = createWorkbenchEventBus();
  const cleanups = new Set<() => void>();
  let debounceTimer: null | ReturnType<typeof setTimeout> = null;
  let disposed = false;

  function getState(): SkeletonState {
    const viewModes: Record<string, ViewMode> = {};
    widgets.forEach((widget) => {
      if (widget.type === 'panel') {
        viewModes[widget.name] = widget.pane.viewMode.value;
      }
    });

    const activeIds: Record<string, null | string> = {};
    containers.forEach((container, name) => {
      activeIds[name] = container.activeId.value;
    });

    return {
      leftWidth: leftWidth.value,
      rightWidth: rightWidth.value,
      bottomHeight: bottomHeight.value,
      leftSplitRatio: leftSplitRatio.value,
      rightSplitRatio: rightSplitRatio.value,
      bottomSplitRatio: bottomSplitRatio.value,
      viewModes,
      activeIds,
    };
  }

  function emitState() {
    if (!disposed) {
      event.emit('skeleton:state-changed', getState());
    }
  }

  function notifyStateChange(debounce = false) {
    if (disposed) return;
    if (debounce) {
      if (debounceTimer !== null) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        debounceTimer = null;
        emitState();
      }, WORKBENCH_STATE_DEBOUNCE);
    } else {
      emitState();
    }
  }

  function registerCleanup(fn: () => void): () => void {
    if (disposed) {
      fn();
      return () => {};
    }
    cleanups.add(fn);
    return () => {
      cleanups.delete(fn);
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    cleanups.forEach((cleanup) => cleanup());
    cleanups.clear();
    event.removeAllListeners();
    focusTracker.dispose();
    containers.forEach((container) => {
      container.activeId.value = null;
    });
    focusedId.value = null;
  }

  const topArea = useArea<InteractionWidgetConfig, IWidget>(
    { createContainer },
    'topArea',
    (config, container) => createWidget(config, container),
  );
  const bottomArea = useArea<InteractionWidgetConfig, IWidget>(
    { createContainer },
    'bottomArea',
    (config, container) => createWidget(config, container),
  );
  const leftTopArea = useArea<PanelWidgetConfig, IWidget>(
    { createContainer },
    'leftTopArea',
    (config, container) => createWidget(config, container),
  );
  const leftBottomArea = useArea<PanelWidgetConfig, IWidget>(
    { createContainer },
    'leftBottomArea',
    (config, container) => createWidget(config, container),
  );
  const rightTopArea = useArea<PanelWidgetConfig, IWidget>(
    { createContainer },
    'rightTopArea',
    (config, container) => createWidget(config, container),
  );
  const rightBottomArea = useArea<PanelWidgetConfig, IWidget>(
    { createContainer },
    'rightBottomArea',
    (config, container) => createWidget(config, container),
  );
  const bottomRightArea = useArea<PanelWidgetConfig, IWidget>(
    { createContainer },
    'bottomRightArea',
    (config, container) => createWidget(config, container),
  );
  const bottomLeftArea = useArea<PanelWidgetConfig, IWidget>(
    { createContainer },
    'bottomLeftArea',
    (config, container) => createWidget(config, container),
  );
  const centerArea = useArea<CenterWidgetConfig, IWidget>(
    { createContainer },
    'centerArea',
    (config, container) => createWidget(config, container),
  );

  function createWidget(
    config: IWidget | SkeletonConfig,
    container: IWidgetContainer<IWidget, any>,
  ): IWidget {
    if (isWidget(config)) {
      return config;
    }
    const widget = useWidget(config, container, self);
    const existingIndex = widgets.findIndex(
      (item) => item.name === widget.name,
    );
    if (existingIndex === -1) {
      widgets.push(widget);
    } else {
      const previous = widgets[existingIndex];
      if (previous && previous !== widget) {
        previous.focusable?.purge();
      }
      // eslint-disable-next-line unicorn/no-confusing-array-splice
      widgets.splice(existingIndex, 1, widget);
    }
    event.emit('skeleton:widget-added', { widget });
    return widget;
  }

  const focusedId = ref<null | string>(null);

  function toggleFocus(id: string) {
    if (focusedId.value === id) {
      blur();
    } else {
      focus(id);
    }
  }

  function focus(id: string) {
    if (disposed) return;
    focusedId.value = id;
    event.emit('skeleton:focus-changed', { focusedId: id });
  }

  function blur() {
    if (disposed) return;
    focusedId.value = null;
    event.emit('skeleton:focus-changed', { focusedId: null });
  }

  function add(
    config: SkeletonConfig,
    extraConfig?: Record<string, any>,
  ): void {
    const merged = extraConfig ? { ...config, ...extraConfig } : config;
    switch (merged.area) {
      case 'bottomArea': {
        bottomArea.add(merged as InteractionWidgetConfig);
        break;
      }
      case 'bottomLeftArea': {
        bottomLeftArea.add(merged as PanelWidgetConfig);
        break;
      }
      case 'bottomRightArea': {
        bottomRightArea.add(merged as PanelWidgetConfig);
        break;
      }
      case 'centerArea': {
        centerArea.add(merged as CenterWidgetConfig);
        break;
      }
      case 'leftBottomArea': {
        leftBottomArea.add(merged as PanelWidgetConfig);
        break;
      }
      case 'leftTopArea': {
        leftTopArea.add(merged as PanelWidgetConfig);
        break;
      }
      case 'rightBottomArea': {
        rightBottomArea.add(merged as PanelWidgetConfig);
        break;
      }
      case 'rightTopArea': {
        rightTopArea.add(merged as PanelWidgetConfig);
        break;
      }
      case 'topArea': {
        topArea.add(merged as InteractionWidgetConfig);
        break;
      }
      default: {
        break;
      }
    }
  }

  function createContainer<
    T extends IWidget = IWidget,
    G extends WidgetItem = SkeletonConfig,
  >(
    name: string,
    handle: (item: G | T, container: IWidgetContainer<T, G | T>) => T,
  ): IWidgetContainer<T, G | T> {
    const container = useWidgetContainer<T, G | T>(handle, self, name);
    containers.set(name, container);

    const initialActiveId = initialState?.activeIds?.[name];
    if (initialActiveId) {
      container.activeId.value = initialActiveId;
    }

    return container;
  }

  Object.assign(self, {
    widgets,
    topArea,
    bottomArea,
    leftTopArea,
    leftBottomArea,
    rightTopArea,
    rightBottomArea,
    bottomRightArea,
    bottomLeftArea,
    centerArea,
    focusedId,
    focusTracker,
    event,
    toggleFocus,
    focus,
    blur,
    add,
    createContainer,
    leftWidth,
    rightWidth,
    bottomHeight,
    leftSplitRatio,
    rightSplitRatio,
    bottomSplitRatio,
    getState,
    notifyStateChange,
    initialState,
    registerCleanup,
    dispose,
  });

  return self;
}

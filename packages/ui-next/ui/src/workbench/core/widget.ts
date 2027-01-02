import type { Ref, VNode } from 'vue';

import type {
  InteractionWidgetAlign,
  SkeletonConfig,
  SkeletonState,
  ViewMode,
  WorkbenchWidgetType,
} from '../types';
import type { WorkbenchEventBus } from './event';
import type { Focusable } from './focus-tracker';
import type { IPane } from './pane';
import type { ISkeleton } from './skeleton';
import type { IWidgetContainer } from './widget-container';

import { computed, h, watch } from 'vue';

import { WidgetTitleView, WidgetView } from '../components/WidgetView';
import { usePane } from './pane';
import { createContent, uniqueId } from './utils';

/**
 * Dropdown popups are portalled to `document.body`, outside the panel element.
 * Mark the popup root and its submenu popups with the owning widget id so
 * interactions inside the menu still count as part of that widget.
 */
export function getWidgetPopupClass(id: string): string {
  return `as-workbench-widget-popup-${id}`;
}

export interface IWidget {
  readonly active: Ref<boolean>;
  readonly align?: InteractionWidgetAlign;
  readonly config: SkeletonConfig;
  readonly container?: IWidgetContainer<IWidget, any>;
  readonly event: WorkbenchEventBus;
  readonly focusable: Focusable;
  readonly focused: Ref<boolean>;
  readonly id: string;
  readonly isWidget: true;
  readonly name: string;
  readonly pane: IPane;
  renderBody(): null | VNode;
  renderContent(): null | VNode;
  renderTitle(): null | VNode;
  readonly type?: WorkbenchWidgetType;
}

export function useWidget(
  config: SkeletonConfig,
  container?: IWidgetContainer<IWidget, any>,
  skeleton?: Pick<
    ISkeleton,
    | 'blur'
    | 'event'
    | 'focus'
    | 'focusedId'
    | 'focusTracker'
    | 'registerCleanup'
  > & {
    initialState?: Partial<SkeletonState>;
    notifyStateChange?: (debounce?: boolean) => void;
  },
): IWidget {
  const { name, props, type } = config;

  const active = computed(() => container?.activeId.value === name);
  const focused = computed(() => skeleton?.focusedId.value === name);

  const id: string = uniqueId(type);
  const align = props?.align ?? 'left';
  const initialViewMode = skeleton?.initialState?.viewModes?.[name] as
    | undefined
    | ViewMode;
  const pane = usePane(initialViewMode, () => {
    skeleton?.notifyStateChange?.(false);
  });

  const focusable = skeleton!.focusTracker.create({
    range: (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target) return false;
      // eslint-disable-next-line unicorn/prefer-query-selector
      const el = document.getElementById(id);
      if (el?.contains(target)) return true;
      if (target.closest(`.${getWidgetPopupClass(id)}`)) return true;
      return Boolean(target.closest?.('[data-workbench-handle="true"]'));
    },
    onActive: () => {
      widget.container?.activate(name);
      skeleton!.event.emit(`widget:${name}:focus`, { widget });
    },
    onBlur: () => {
      skeleton!.blur();
      skeleton!.event.emit(`widget:${name}:blur`, { widget });
      if (
        pane.viewMode.value === 'DockUnpinned' ||
        pane.viewMode.value === 'Undock'
      ) {
        container?.deactivate();
      }
    },
  });

  function renderBody() {
    const { content, contentProps } = config;
    return createContent(content, {
      ...contentProps,
      config,
      event: widget.event,
    });
  }

  function renderContent() {
    return h(WidgetView, { key: id, widget });
  }

  function renderTitle() {
    return h(WidgetTitleView, { key: id, widget });
  }

  const widget: IWidget = {
    id,
    type,
    isWidget: true,
    name,
    align,
    config,
    active,
    focused,
    container,
    pane,
    focusable,
    event: skeleton!.event,
    renderBody,
    renderContent,
    renderTitle,
  };

  props?.onInit?.(widget);

  if (skeleton?.event) {
    const stop = watch(
      () => pane.viewMode.value,
      (mode) => {
        skeleton.event.emit(`widget:${name}:view-mode-changed`, {
          widget,
          mode,
        });
      },
    );
    skeleton.registerCleanup?.(stop);
  }

  return widget;
}

export function isWidget(obj: any): obj is IWidget {
  return Boolean(obj && obj.isWidget);
}

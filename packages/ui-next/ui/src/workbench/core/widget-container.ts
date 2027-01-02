import type { Ref } from 'vue';

import type { Focusable } from './focus-tracker';
import type { ISkeleton } from './skeleton';

import { ref } from 'vue';

export interface WidgetItem {
  focusable?: Focusable;
  name: string;
}

export interface IWidgetContainer<
  T extends WidgetItem = WidgetItem,
  G extends WidgetItem = WidgetItem,
> {
  /** Activate a widget, deactivating any previously active widget. */
  activate(id: string): void;
  activeId: Ref<null | string>;
  add(item: G | T): T;
  deactivate(): void;
  get(name: string): null | T;
  getAt(index: number): null | T;
  indexOf(item: T): number;
  items: Ref<T[]>;
  remove(name: string): null | T;
  toggleActive(id: string): void;
}

export type WidgetContainerHandle<
  T extends WidgetItem,
  G extends WidgetItem,
> = (item: G | T, container: IWidgetContainer<T, G>) => T;

export function useWidgetContainer<
  T extends WidgetItem = any,
  G extends WidgetItem = any,
>(
  handle: WidgetContainerHandle<T, G>,
  skeleton: ISkeleton,
  _areaName?: string,
): IWidgetContainer<T, G> {
  const maps = new Map<string, T>();
  const items: Ref<T[]> = ref([]);
  const activeId = ref<null | string>(null);

  const self: IWidgetContainer<T, G> = {
    items,
    activeId,
    add,
    get,
    getAt,
    indexOf,
    remove,
    activate,
    deactivate,
    toggleActive,
  };

  function add(item: G | T): T {
    const nextItem = handle(item, self);
    const origin = get(nextItem.name);
    if (origin === nextItem) return origin;
    const index = origin ? items.value.indexOf(origin) : -1;
    if (index > -1) {
      // eslint-disable-next-line unicorn/no-confusing-array-splice
      items.value.splice(index, 1, nextItem);
    } else {
      items.value.push(nextItem);
    }
    maps.set(nextItem.name, nextItem);
    // Initial state can restore an active widget before its focusable exists.
    // Bring that widget into the instance-local focus stack once it is mapped.
    if (activeId.value === nextItem.name) {
      nextItem.focusable?.active();
    }
    return nextItem;
  }

  function get(name: string): null | T {
    return maps.get(name) ?? null;
  }

  function getAt(index: number): null | T {
    return items.value[index] ?? null;
  }

  function indexOf(item: T): number {
    return items.value.indexOf(item);
  }

  function remove(name: string): null | T {
    const item = maps.get(name);
    if (!item) return null;
    const index = items.value.indexOf(item);
    if (index !== -1) items.value.splice(index, 1);
    maps.delete(name);

    const widgetIndex = skeleton.widgets.indexOf(item as any);
    if (widgetIndex !== -1) {
      skeleton.widgets.splice(widgetIndex, 1);
    }
    if (activeId.value === name) {
      activeId.value = null;
    }
    if (skeleton.focusedId.value === name) {
      skeleton.blur();
    }
    skeleton.event.emit('skeleton:widget-removed', { name, widget: item });
    skeleton.notifyStateChange(false);
    return item;
  }

  function activate(id: string): void {
    if (!maps.has(id)) return;
    activeId.value = id;
    skeleton.focus(id);
    maps.get(id)?.focusable?.active();
    skeleton.event.emit(`widget:${id}:activated`, { widget: maps.get(id) });
    skeleton.notifyStateChange(false);
  }

  function deactivate(): void {
    const current = activeId.value;
    activeId.value = null;
    skeleton.blur();
    if (current && maps.has(current)) {
      maps.get(current)?.focusable?.suspense();
      skeleton.event.emit(`widget:${current}:deactivated`, {
        widget: maps.get(current),
      });
    }
    skeleton.notifyStateChange(false);
  }

  function toggleActive(id: string): void {
    if (activeId.value === id) {
      deactivate();
    } else {
      activate(id);
    }
  }

  return self;
}

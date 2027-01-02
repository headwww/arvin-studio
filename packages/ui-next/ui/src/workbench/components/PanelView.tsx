import type { PropType, SlotsType } from 'vue';

import type { IWidget } from '../core/widget';
import type { MenuItemConfig, ViewMode } from '../types';

import { defineComponent, h } from 'vue';

import { EllipsisOutlined, MinusOutlined } from '@arvin-studio/icons';

import Button from '../../button';
import { useComponentBaseConfig } from '../../config-provider/context';
import Dropdown from '../../dropdown';
import useLocale from '../../locale/useLocale';
import { createContent } from '../core/utils';
import { getWidgetPopupClass } from '../core/widget';
import { workbenchEnUS } from '../locale';

const viewModeKeys = new Set<string>(['DockPinned', 'DockUnpinned', 'Undock']);

/** Keep dividers only between actual menu entries. */
function normalizeMenuItems(items: any[]): any[] {
  const normalized: any[] = [];
  for (const entry of items) {
    if (entry?.type === 'divider') {
      const previous = normalized[normalized.length - 1];
      if (!previous || previous.type === 'divider') continue;
    }
    normalized.push(entry);
  }
  while (normalized[normalized.length - 1]?.type === 'divider') {
    normalized.pop();
  }
  return normalized;
}

function findItem(
  items: MenuItemConfig[] | undefined,
  key: string,
): MenuItemConfig | undefined {
  if (!items) return undefined;
  for (const item of items) {
    if (item.key === key) return item;
    if (item.children?.length) {
      const found = findItem(item.children, key);
      if (found) return found;
    }
  }
  return undefined;
}

interface PanelViewSlots {
  actionsExtra?: () => any;
}

export const PanelView = defineComponent({
  name: 'WorkbenchPanelView',
  props: {
    anchor: { type: String, required: true },
    widget: Object as PropType<IWidget>,
    menuItems: Array as PropType<MenuItemConfig[]>,
  },
  slots: Object as SlotsType<PanelViewSlots>,
  setup(props, { slots }) {
    const { prefixCls } = useComponentBaseConfig('workbench');
    const [locale] = useLocale('Workbench', workbenchEnUS);

    function handleClick(key: string) {
      const widget = props.widget;
      if (!widget) return;
      widget.event.emitGlobal(`panel:${widget.name}:menu-click`, {
        widget,
        key,
      });
      const widgetProps = widget.config.props;
      const panelItems = widgetProps?.panelMenuItems as
        | MenuItemConfig[]
        | undefined;
      const item = findItem(panelItems, key) ?? findItem(props.menuItems, key);
      if (item?.onClick) {
        item.onClick(key, widget);
        return;
      }
      if (viewModeKeys.has(key)) {
        widget.pane.setViewMode(key as ViewMode);
        // Keep the owning panel active after switching view modes, even when
        // the menu was opened through its portalled overlay.
        widget.focusable.active();
      } else if (key === 'help') {
        widgetProps?.onHelpClick?.();
      }
    }

    function handlePanelClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('button')) return;
      props.widget?.focusable.active();
    }

    function handleMinimize() {
      const widget = props.widget;
      if (!widget) return;
      widget.event.emitGlobal(`panel:${widget.name}:minimize`, { widget });
      widget.container?.deactivate();
    }

    function renderItems(
      items: MenuItemConfig[],
      currentMode: undefined | ViewMode,
      popupClass: undefined | string,
      path = 'menu',
    ): any[] {
      const entries = items.map((item, index) => {
        if (item.type === 'divider') {
          return {
            type: 'divider',
            key: item.key ?? `${path}-divider-${index}`,
          };
        }
        const key = item.key ?? '';
        const entry: Record<string, any> = {
          key,
          label: item.label,
          icon: item.icon,
        };
        if (
          item.disabled ||
          (currentMode !== undefined &&
            viewModeKeys.has(key) &&
            currentMode === key)
        ) {
          entry.disabled = true;
        }
        if (item.danger) entry.danger = true;
        if (item.children?.length) {
          entry.popupClassName = popupClass;
          entry.children = renderItems(
            item.children,
            currentMode,
            popupClass,
            `${path}-${key || index}`,
          );
        }
        return entry;
      });
      return normalizeMenuItems(entries);
    }

    return () => {
      const widget = props.widget;
      const currentMode = widget?.pane.viewMode.value;
      const widgetProps = widget?.config.props;
      const panelMenuItems = widgetProps?.panelMenuItems as
        | MenuItemConfig[]
        | undefined;
      const hasPanelMenuItems = Boolean(panelMenuItems?.length);
      const hasCustomItems = Boolean(props.menuItems?.length);
      const showHelp = widgetProps?.showHelp !== false;
      const loc = locale?.value?.panel ?? workbenchEnUS.panel;
      const popupClass = widget ? getWidgetPopupClass(widget.id) : undefined;
      const groups: any[][] = [];
      if (hasPanelMenuItems) {
        groups.push(
          renderItems(panelMenuItems!, currentMode, popupClass, 'panel'),
        );
      }
      if (hasCustomItems) {
        groups.push(
          renderItems(props.menuItems!, currentMode, popupClass, 'custom'),
        );
      }
      groups.push(
        renderItems(
          [
            {
              key: 'viewMode',
              label: loc.viewMode,
              children: [
                { key: 'DockPinned', label: loc.dockPinned },
                { key: 'DockUnpinned', label: loc.dockUnpinned },
                { key: 'Undock', label: loc.undock },
              ],
            },
          ],
          currentMode,
          popupClass,
          'builtin',
        ),
      );
      if (showHelp) {
        groups.push(
          renderItems(
            [{ key: 'help', label: loc.help }],
            currentMode,
            popupClass,
            'help',
          ),
        );
      }

      const menuItems: any[] = [];
      for (const [groupIndex, group] of groups.entries()) {
        if (!group.length) continue;
        if (menuItems.length) {
          menuItems.push({
            type: 'divider',
            key: `menu-divider-${groupIndex}`,
          });
        }
        menuItems.push(...group);
      }

      const panelTitleExtra = widgetProps?.panelTitleExtra;
      const panelActionsExtra = widgetProps?.panelActionsExtra;
      const actionButtonClass = `${prefixCls.value}-panel__action-btn`;

      const moreButton = h(
        Button as any,
        {
          type: 'text',
          size: 'small',
          class: actionButtonClass,
          title: loc.more,
          'aria-label': loc.more,
          icon: h(EllipsisOutlined),
        },
        {},
      );
      const dropdown = h(
        Dropdown as any,
        {
          trigger: ['click'],
          placement: 'bottomLeft',
          disabled: !widget,
          rootClass: popupClass,
          menu: {
            items: menuItems,
          },
          // Dropdown owns the Menu click event and forwards it through
          // `menuClick`; a `menu.onClick` callback is not invoked by Dropdown.
          onMenuClick: (info: { key: number | string }) =>
            handleClick(String(info.key)),
        },
        { default: () => moreButton },
      );
      const minimizeButton = h(
        Button as any,
        {
          type: 'text',
          size: 'small',
          class: actionButtonClass,
          title: loc.minimize,
          'aria-label': loc.minimize,
          icon: h(MinusOutlined),
          disabled: !widget,
          onClick: handleMinimize,
        },
        {},
      );
      const title = widgetProps?.title || widget?.name || '';

      return (
        <div
          class={`${prefixCls.value}-panel`}
          id={widget?.id}
          onClick={handlePanelClick}
        >
          <div class={`${prefixCls.value}-panel__header`}>
            <span class={`${prefixCls.value}-panel__title`}>
              {createContent(title)}
            </span>
            {panelTitleExtra && createContent(panelTitleExtra)}
            <div class={`${prefixCls.value}-panel__actions`}>
              {panelActionsExtra && createContent(panelActionsExtra)}
              {slots.actionsExtra?.()}
              {dropdown}
              {minimizeButton}
            </div>
          </div>
          <div class={`${prefixCls.value}-panel__body`} id={props.anchor} />
        </div>
      );
    };
  },
});

export default PanelView;

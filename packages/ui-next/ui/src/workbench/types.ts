import type { Component, VNode } from 'vue';

import type { IWidget } from './core/widget';

export type WorkbenchArea =
  | 'bottomArea'
  | 'bottomLeftArea'
  | 'bottomRightArea'
  | 'centerArea'
  | 'leftBottomArea'
  | 'leftTopArea'
  | 'rightBottomArea'
  | 'rightTopArea'
  | 'topArea';

export type WorkbenchWidgetType = 'interaction' | 'panel';

export type ViewMode = 'DockPinned' | 'DockUnpinned' | 'Undock';

export type InteractionWidgetAlign = 'center' | 'left' | 'right';

export type WorkbenchContent = Component | string | VNode;

export interface MenuItemConfig {
  children?: MenuItemConfig[];
  danger?: boolean;
  disabled?: boolean;
  icon?: VNode;
  key?: string;
  label?: string;
  /** Called with the clicked key and the owning widget. */
  onClick?: (key: string, widget: IWidget) => void;
  type?: 'divider' | 'item';
}

export interface PanelWidgetProps {
  [key: string]: any;
  /** Custom renderer used when the widget throws during render. */
  errorFallback?:
    | ((props: { error: string; widget: IWidget }) => any)
    | Component;
  /** Icon displayed before the panel title. */
  icon?: WorkbenchContent;
  /** Called when the built-in help entry is clicked. */
  onHelpClick?: () => void;
  /** Called once when the widget instance is created. */
  onInit?: (widget: IWidget) => void;
  /** Custom content rendered before the panel actions. */
  panelActionsExtra?: WorkbenchContent;
  /** Custom entries appended to the panel overflow menu. */
  panelMenuItems?: MenuItemConfig[];
  /** Custom content rendered after the panel title. */
  panelTitleExtra?: WorkbenchContent;
  /** Whether to show the built-in help entry. Defaults to true. */
  showHelp?: boolean;
  /** Panel title. Defaults to the widget name. */
  title?: WorkbenchContent;
}

export interface CenterWidgetProps {
  [key: string]: any;
  onInit?: (widget: IWidget) => void;
}

export interface InteractionWidgetProps {
  [key: string]: any;
  align?: InteractionWidgetAlign;
  onInit?: (widget: IWidget) => void;
  title?: WorkbenchContent;
}

export interface WidgetBaseConfig {
  [extra: string]: any;
  area?: WorkbenchArea;
  content?: WorkbenchContent;
  contentProps?: Record<string, any>;
  focusable?: any;
  /** Sort index inside the area. Defaults to 0. */
  index?: number;
  name: string;
  props?: Record<string, any>;
  type?: WorkbenchWidgetType;
}

export interface PanelWidgetConfig extends WidgetBaseConfig {
  content?: WorkbenchContent;
  props?: PanelWidgetProps;
  type: 'panel';
}

export interface CenterWidgetConfig extends WidgetBaseConfig {
  content?: WorkbenchContent;
  props?: CenterWidgetProps;
  type: 'panel';
}

export interface InteractionWidgetConfig extends WidgetBaseConfig {
  content?: WorkbenchContent;
  props?: InteractionWidgetProps;
  type: 'interaction';
}

export type SkeletonConfig =
  | CenterWidgetConfig
  | InteractionWidgetConfig
  | PanelWidgetConfig
  | WidgetBaseConfig;

export interface SkeletonState {
  /** Active widget name per area. */
  activeIds: Record<string, null | string>;
  /** Bottom docked row height in px. Defaults to 300. */
  bottomHeight: number;
  /** Left/right split ratio of the bottom row (0~1). Defaults to 0.5. */
  bottomSplitRatio: number;
  /** Top/bottom split ratio of the left column (0~1). Defaults to 0.5. */
  leftSplitRatio: number;
  /** Left docked column width in px. Defaults to 340. */
  leftWidth: number;
  /** Top/bottom split ratio of the right column (0~1). Defaults to 0.5. */
  rightSplitRatio: number;
  /** Right docked column width in px. Defaults to 340. */
  rightWidth: number;
  /** View mode per panel widget name. */
  viewModes: Record<string, ViewMode>;
}

export interface WorkbenchLocale {
  panel: {
    dockPinned: string;
    dockUnpinned: string;
    help: string;
    minimize: string;
    more: string;
    undock: string;
    viewMode: string;
  };
  /** Template with `{name}`. */
  widgetError?: string;
}

export interface WorkbenchOptions {
  initialState?: Partial<SkeletonState>;
}

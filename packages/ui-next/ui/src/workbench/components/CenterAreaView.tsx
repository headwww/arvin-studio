import type { PropType } from 'vue';

import type { IArea } from '../core/area';
import type { ISkeleton } from '../core/skeleton';
import type { IWidget } from '../core/widget';
import type { CenterWidgetConfig, WorkbenchArea } from '../types';

import {
  computed,
  defineComponent,
  onMounted,
  onUnmounted,
  Teleport,
} from 'vue';

import { useComponentBaseConfig } from '../../config-provider/context';
import PanelView from './PanelView';

let centerAreaSeed = 0;

export const CenterAreaView = defineComponent({
  name: 'WorkbenchCenterAreaView',
  props: {
    skeleton: { type: Object as PropType<ISkeleton>, required: true },
    centerArea: Object as PropType<IArea<CenterWidgetConfig, any>>,
  },
  setup(props) {
    const { prefixCls } = useComponentBaseConfig('workbench');
    const sk = props.skeleton;
    const instanceId = ++centerAreaSeed;
    const id = (suffix: string) => `workbench-${instanceId}-${suffix}`;
    const ids = {
      widgetOffscreen: id('widget-offscreen'),
      centerOffscreen: id('center-offscreen'),
      center: id('center-area'),
      leftTop: id('left-top-area'),
      leftBottom: id('left-bottom-area'),
      rightTop: id('right-top-area'),
      rightBottom: id('right-bottom-area'),
      bottomLeft: id('bottom-left-area'),
      bottomRight: id('bottom-right-area'),
      leftUndocked: id('left-undocked-area'),
      rightUndocked: id('right-undocked-area'),
      bottomUndocked: id('bottom-undocked-area'),
    };

    let unmountFocusTracker: (() => void) | null = null;
    onMounted(() => {
      unmountFocusTracker = sk.focusTracker.mount(window);
    });
    onUnmounted(() => {
      unmountFocusTracker?.();
    });

    function startDrag(
      event: MouseEvent,
      axis: 'x' | 'y',
      onMove: (delta: number) => void,
    ) {
      event.preventDefault();
      const startPos = axis === 'x' ? event.clientX : event.clientY;
      const onMouseMove = (moveEvent: MouseEvent) => {
        const current = axis === 'x' ? moveEvent.clientX : moveEvent.clientY;
        onMove(current - startPos);
      };
      const onMouseUp = () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    }

    function dragLeftWidth(event: MouseEvent) {
      const base = sk.leftWidth.value;
      startDrag(event, 'x', (delta) => {
        sk.leftWidth.value = Math.max(160, Math.min(600, base + delta));
        sk.notifyStateChange(true);
      });
    }

    function dragRightWidth(event: MouseEvent) {
      const base = sk.rightWidth.value;
      startDrag(event, 'x', (delta) => {
        sk.rightWidth.value = Math.max(160, Math.min(600, base - delta));
        sk.notifyStateChange(true);
      });
    }

    function dragBottomHeight(event: MouseEvent) {
      const base = sk.bottomHeight.value;
      startDrag(event, 'y', (delta) => {
        sk.bottomHeight.value = Math.max(80, Math.min(600, base - delta));
        sk.notifyStateChange(true);
      });
    }

    function dragLeftSplit(event: MouseEvent, totalHeight: number) {
      if (!totalHeight) return;
      const base = sk.leftSplitRatio.value;
      startDrag(event, 'y', (delta) => {
        sk.leftSplitRatio.value = Math.max(
          0.15,
          Math.min(0.85, base + delta / totalHeight),
        );
        sk.notifyStateChange(true);
      });
    }

    function dragRightSplit(event: MouseEvent, totalHeight: number) {
      if (!totalHeight) return;
      const base = sk.rightSplitRatio.value;
      startDrag(event, 'y', (delta) => {
        sk.rightSplitRatio.value = Math.max(
          0.15,
          Math.min(0.85, base + delta / totalHeight),
        );
        sk.notifyStateChange(true);
      });
    }

    function dragBottomSplit(event: MouseEvent, totalWidth: number) {
      if (!totalWidth) return;
      const base = sk.bottomSplitRatio.value;
      startDrag(event, 'x', (delta) => {
        sk.bottomSplitRatio.value = Math.max(
          0.15,
          Math.min(0.85, base + delta / totalWidth),
        );
        sk.notifyStateChange(true);
      });
    }

    const center = computed(() => props.centerArea ?? sk.centerArea);

    function getActiveWidget(activeId: null | string): IWidget | null {
      if (!activeId) return null;
      return sk.widgets.find((widget) => widget.name === activeId) ?? null;
    }

    function isDocked(activeId: null | string) {
      const mode = getActiveWidget(activeId)?.pane.viewMode.value;
      return mode === 'DockPinned' || mode === 'DockUnpinned';
    }

    const activeWidgets = computed(() => ({
      leftTop: getActiveWidget(sk.leftTopArea.container.activeId.value),
      leftBottom: getActiveWidget(sk.leftBottomArea.container.activeId.value),
      rightTop: getActiveWidget(sk.rightTopArea.container.activeId.value),
      rightBottom: getActiveWidget(sk.rightBottomArea.container.activeId.value),
      bottomLeft: getActiveWidget(sk.bottomLeftArea.container.activeId.value),
      bottomRight: getActiveWidget(sk.bottomRightArea.container.activeId.value),
    }));

    const visibility = computed(() => {
      const leftTop = isDocked(sk.leftTopArea.container.activeId.value);
      const leftBottom = isDocked(sk.leftBottomArea.container.activeId.value);
      const rightTop = isDocked(sk.rightTopArea.container.activeId.value);
      const rightBottom = isDocked(sk.rightBottomArea.container.activeId.value);
      const bottomLeft = isDocked(sk.bottomLeftArea.container.activeId.value);
      const bottomRight = isDocked(sk.bottomRightArea.container.activeId.value);
      return {
        leftTop,
        leftBottom,
        rightTop,
        rightBottom,
        bottomLeft,
        bottomRight,
        left: leftTop || leftBottom,
        right: rightTop || rightBottom,
        bottom: bottomLeft || bottomRight,
      };
    });

    const sideAreas: Record<'bottom' | 'left' | 'right', WorkbenchArea[]> = {
      left: ['leftTopArea', 'leftBottomArea'],
      right: ['rightTopArea', 'rightBottomArea'],
      bottom: ['bottomLeftArea', 'bottomRightArea'],
    };

    function makeUndockedWidget(side: 'bottom' | 'left' | 'right') {
      return computed(() => {
        const focusedName = sk.focusedId.value;
        if (!focusedName) return null;
        const widget = sk.widgets.find((item) => item.name === focusedName);
        if (!widget || widget.pane.viewMode.value !== 'Undock') return null;
        const belongs = sideAreas[side].some((area) => {
          const target = sk[area] as IArea<any, IWidget>;
          return target.container.items.value.some(
            (item) => item.name === widget.name,
          );
        });
        return belongs ? widget : null;
      });
    }

    const leftUndockedWidget = makeUndockedWidget('left');
    const rightUndockedWidget = makeUndockedWidget('right');
    const bottomUndockedWidget = makeUndockedWidget('bottom');

    const panelTeleports = computed(() => {
      const map: Record<string, string> = {};
      const panelWidgets = sk.widgets.filter(
        (widget) => widget.type === 'panel',
      );
      const sideIndex = new Map<string, string>();
      const sideMap: Array<[WorkbenchArea, string]> = [
        ['leftTopArea', ids.leftUndocked],
        ['leftBottomArea', ids.leftUndocked],
        ['rightTopArea', ids.rightUndocked],
        ['rightBottomArea', ids.rightUndocked],
        ['bottomLeftArea', ids.bottomUndocked],
        ['bottomRightArea', ids.bottomUndocked],
      ];
      sideMap.forEach(([area, anchor]) => {
        const container = (sk[area] as IArea<any, IWidget>).container;
        container.items.value.forEach((widget) => {
          sideIndex.set(widget.name, anchor);
        });
      });

      const dockTargets: Record<string, string> = {};
      const addDockTarget = (activeId: null | string, anchor: string) => {
        if (activeId) dockTargets[activeId] = anchor;
      };
      addDockTarget(sk.leftTopArea.container.activeId.value, ids.leftTop);
      addDockTarget(sk.leftBottomArea.container.activeId.value, ids.leftBottom);
      addDockTarget(sk.rightTopArea.container.activeId.value, ids.rightTop);
      addDockTarget(
        sk.rightBottomArea.container.activeId.value,
        ids.rightBottom,
      );
      addDockTarget(sk.bottomLeftArea.container.activeId.value, ids.bottomLeft);
      addDockTarget(
        sk.bottomRightArea.container.activeId.value,
        ids.bottomRight,
      );

      const winners: Record<string, string | undefined> = {};
      const focusedName = sk.focusedId.value;
      if (focusedName) {
        const focusedWidget = sk.widgets.find(
          (widget) => widget.name === focusedName,
        );
        if (focusedWidget?.pane.viewMode.value === 'Undock') {
          const anchor = sideIndex.get(focusedName);
          if (anchor) winners[anchor] = focusedName;
        }
      }

      const centerNames = new Set(
        center.value.container.items.value.map((widget) => widget.name),
      );
      panelWidgets.forEach((widget) => {
        let target = ids.widgetOffscreen;
        if (widget.pane.viewMode.value === 'Undock') {
          const anchor = sideIndex.get(widget.name);
          if (anchor && winners[anchor] === widget.name) target = anchor;
        } else if (!centerNames.has(widget.name)) {
          target = dockTargets[widget.name] ?? ids.widgetOffscreen;
        }
        map[widget.name] = target;
      });
      return map;
    });

    const centerTeleports = computed(() => {
      const map: Record<string, string> = {};
      const container = center.value.container;
      const activeId = container.activeId.value;
      container.items.value.forEach((widget) => {
        map[widget.name] =
          widget.name === activeId ? ids.center : ids.centerOffscreen;
      });
      return map;
    });

    const sizes = computed(() => ({
      leftTop: `calc((100% - 4px) * ${sk.leftSplitRatio.value})`,
      leftBottom: `calc((100% - 4px) * ${1 - sk.leftSplitRatio.value})`,
      rightTop: `calc((100% - 4px) * ${sk.rightSplitRatio.value})`,
      rightBottom: `calc((100% - 4px) * ${1 - sk.rightSplitRatio.value})`,
      bottomLeft: `calc((100% - 4px) * ${sk.bottomSplitRatio.value})`,
      bottomRight: `calc((100% - 4px) * ${1 - sk.bottomSplitRatio.value})`,
    }));

    const handleClass = (axis: 'x' | 'y', modifier?: string) =>
      [
        `${prefixCls.value}-handle`,
        `${prefixCls.value}-handle--${axis}`,
        modifier && `${prefixCls.value}-handle--${modifier}`,
      ]
        .filter(Boolean)
        .join(' ');

    function panelStyle(
      visible: boolean,
      extra?: Record<string, string | undefined>,
    ) {
      return {
        ...(!visible && { display: 'none' }),
        ...extra,
      };
    }

    return () => {
      const view = visibility.value;
      const current = activeWidgets.value;
      const centerContainer = center.value.container;
      const leftBoth = view.leftTop && view.leftBottom;
      const rightBoth = view.rightTop && view.rightBottom;
      const bottomBoth = view.bottomLeft && view.bottomRight;
      const centerNames = new Set(
        centerContainer.items.value.map((widget) => widget.name),
      );
      const panelWidgets = sk.widgets.filter(
        (widget) => widget.type === 'panel' && !centerNames.has(widget.name),
      );

      return (
        <div class={`${prefixCls.value}-center-area`}>
          <div
            class={`${prefixCls.value}-offscreen`}
            data-workbench-offscreen="true"
            id={ids.widgetOffscreen}
          />
          <div
            class={`${prefixCls.value}-center-area__offscreen ${prefixCls.value}-offscreen`}
            data-workbench-offscreen="true"
            id={ids.centerOffscreen}
          />

          {panelWidgets.map((widget) => (
            <Teleport
              defer
              key={widget.name}
              to={`#${panelTeleports.value[widget.name] ?? ids.widgetOffscreen}`}
            >
              {widget.renderContent()}
            </Teleport>
          ))}

          {centerContainer.items.value.map((widget) => (
            <Teleport
              defer
              key={widget.name}
              to={`#${centerTeleports.value[widget.name] ?? ids.centerOffscreen}`}
            >
              {widget.renderContent()}
            </Teleport>
          ))}

          <div
            class={`${prefixCls.value}-undocked ${prefixCls.value}-undocked--left`}
            style={{
              display: leftUndockedWidget.value ? undefined : 'none',
              width: `${sk.leftWidth.value}px`,
            }}
          >
            <PanelView
              anchor={ids.leftUndocked}
              widget={leftUndockedWidget.value ?? undefined}
            />
            <div
              class={handleClass('x', 'edge-right')}
              data-workbench-handle="true"
              onMousedown={dragLeftWidth}
            />
          </div>

          <div
            class={`${prefixCls.value}-undocked ${prefixCls.value}-undocked--right`}
            style={{
              display: rightUndockedWidget.value ? undefined : 'none',
              width: `${sk.rightWidth.value}px`,
            }}
          >
            <div
              class={handleClass('x', 'edge-left')}
              data-workbench-handle="true"
              onMousedown={dragRightWidth}
            />
            <PanelView
              anchor={ids.rightUndocked}
              widget={rightUndockedWidget.value ?? undefined}
            />
          </div>

          <div
            class={`${prefixCls.value}-undocked ${prefixCls.value}-undocked--bottom`}
            style={{
              display: bottomUndockedWidget.value ? undefined : 'none',
              height: `${sk.bottomHeight.value}px`,
            }}
          >
            <div
              class={handleClass('y', 'edge-top')}
              data-workbench-handle="true"
              onMousedown={dragBottomHeight}
            />
            <PanelView
              anchor={ids.bottomUndocked}
              widget={bottomUndockedWidget.value ?? undefined}
            />
          </div>

          <div class={`${prefixCls.value}-center-area__main`}>
            <div
              class={`${prefixCls.value}-center-area__left`}
              style={{
                display: view.left ? undefined : 'none',
                width: `${sk.leftWidth.value}px`,
              }}
            >
              <div class={`${prefixCls.value}-center-area__docked-panels`}>
                <PanelView
                  anchor={ids.leftTop}
                  style={panelStyle(
                    view.leftTop,
                    leftBoth
                      ? { height: sizes.value.leftTop, flex: 'none' }
                      : {},
                  )}
                  widget={current.leftTop ?? undefined}
                />
                {leftBoth && (
                  <div
                    class={handleClass('y')}
                    data-workbench-handle="true"
                    onMousedown={(event: MouseEvent) => {
                      const target = (
                        event.currentTarget as HTMLElement
                      ).closest(
                        `.${prefixCls.value}-center-area__docked-panels`,
                      ) as HTMLElement | null;
                      dragLeftSplit(event, target?.clientHeight ?? 0);
                    }}
                  />
                )}
                <PanelView
                  anchor={ids.leftBottom}
                  style={panelStyle(
                    view.leftBottom,
                    leftBoth
                      ? { height: sizes.value.leftBottom, flex: 'none' }
                      : {},
                  )}
                  widget={current.leftBottom ?? undefined}
                />
              </div>
            </div>

            {view.left && !leftUndockedWidget.value && (
              <div
                class={handleClass('x')}
                data-workbench-handle="true"
                onMousedown={dragLeftWidth}
              />
            )}

            <div
              class={`${prefixCls.value}-center-area__editor`}
              id={ids.center}
            />

            {view.right && !rightUndockedWidget.value && (
              <div
                class={handleClass('x')}
                data-workbench-handle="true"
                onMousedown={dragRightWidth}
              />
            )}

            <div
              class={`${prefixCls.value}-center-area__right`}
              style={{
                display: view.right ? undefined : 'none',
                width: `${sk.rightWidth.value}px`,
              }}
            >
              <div class={`${prefixCls.value}-center-area__docked-panels`}>
                <PanelView
                  anchor={ids.rightTop}
                  style={panelStyle(
                    view.rightTop,
                    rightBoth
                      ? { height: sizes.value.rightTop, flex: 'none' }
                      : {},
                  )}
                  widget={current.rightTop ?? undefined}
                />
                {rightBoth && (
                  <div
                    class={handleClass('y')}
                    data-workbench-handle="true"
                    onMousedown={(event: MouseEvent) => {
                      const target = (
                        event.currentTarget as HTMLElement
                      ).closest(
                        `.${prefixCls.value}-center-area__docked-panels`,
                      ) as HTMLElement | null;
                      dragRightSplit(event, target?.clientHeight ?? 0);
                    }}
                  />
                )}
                <PanelView
                  anchor={ids.rightBottom}
                  style={panelStyle(
                    view.rightBottom,
                    rightBoth
                      ? { height: sizes.value.rightBottom, flex: 'none' }
                      : {},
                  )}
                  widget={current.rightBottom ?? undefined}
                />
              </div>
            </div>
          </div>

          {view.bottom && !bottomUndockedWidget.value && (
            <div
              class={handleClass('y', 'bottom-edge')}
              data-workbench-handle="true"
              onMousedown={dragBottomHeight}
            />
          )}

          <div
            class={`${prefixCls.value}-center-area__bottom`}
            style={{
              display: view.bottom ? undefined : 'none',
              height: `${sk.bottomHeight.value}px`,
            }}
          >
            <PanelView
              anchor={ids.bottomLeft}
              style={panelStyle(
                view.bottomLeft,
                bottomBoth
                  ? { width: sizes.value.bottomLeft, flex: 'none' }
                  : {},
              )}
              widget={current.bottomLeft ?? undefined}
            />
            {bottomBoth && (
              <div
                class={handleClass('x')}
                data-workbench-handle="true"
                onMousedown={(event: MouseEvent) => {
                  const target = (event.currentTarget as HTMLElement).closest(
                    `.${prefixCls.value}-center-area__bottom`,
                  ) as HTMLElement | null;
                  dragBottomSplit(event, target?.clientWidth ?? 0);
                }}
              />
            )}
            <PanelView
              anchor={ids.bottomRight}
              style={panelStyle(
                view.bottomRight,
                bottomBoth
                  ? { width: sizes.value.bottomRight, flex: 'none' }
                  : {},
              )}
              widget={current.bottomRight ?? undefined}
            />
          </div>
        </div>
      );
    };
  },
});

export default CenterAreaView;

import type { MaybeRefOrGetter, Ref } from 'vue';

import { computed, ref, toValue, watch } from 'vue';

/** 弹窗与视口边缘保持的最小间距 */
const VIEWPORT_MARGIN = 8;

/** 拖动手柄内这些元素使用自身的交互，不触发拖动 */
const INTERACTIVE_SELECTOR = [
  'a',
  'button',
  'input',
  'select',
  'textarea',
  '[contenteditable]:not([contenteditable="false"])',
  '[data-no-drag]',
].join(', ');

export interface UseModalDragOptions {
  /** 是否允许拖动 */
  enabled: MaybeRefOrGetter<boolean>;
  /** Modal 是否打开；关闭时结束拖动，重新打开时复位位置 */
  open: MaybeRefOrGetter<boolean>;
  /** 组件前缀，用于查找手柄与交互元素 */
  prefixCls: MaybeRefOrGetter<string>;
  /** Modal 面板元素（即 role="dialog" 的节点） */
  panel: Ref<HTMLElement | null>;
}

interface DragSession {
  pointerId: number;
  handle: HTMLElement;
  panel: HTMLElement;
  startX: number;
  startY: number;
  startOffsetX: number;
  startOffsetY: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/**
 * 让 Modal 面板可以通过标题区域拖动。
 *
 * - 拖动位移使用独立的 `translate` 属性，避免与开合动画的 `transform` 冲突
 * - 拖出视口前会被限制；弹窗本身大于视口时退化为「至少让手柄留在视口内」
 * - 重新打开、关闭、禁用或面板卸载时都会正确结束拖动
 */
export function useModalDrag(options: UseModalDragOptions) {
  const offset = ref({ x: 0, y: 0 });
  const dragging = ref(false);

  let session: DragSession | null = null;

  const enabled = computed(() => Boolean(toValue(options.enabled)));
  const handleSelector = computed(
    () =>
      `.${toValue(options.prefixCls)}-header, .${toValue(options.prefixCls)}-confirm-title`,
  );

  function getHandle(panelEl: HTMLElement): HTMLElement | null {
    const handles = panelEl.querySelectorAll<HTMLElement>(handleSelector.value);
    for (const handle of handles) {
      const rect = handle.getBoundingClientRect();
      // confirm 弹窗会隐藏 header，需要优先选真正可用的手柄
      if (rect.width > 0 && rect.height > 0) {
        return handle;
      }
    }
    return null;
  }

  function resetOffset() {
    offset.value = { x: 0, y: 0 };
  }

  function getAxisBounds(
    layoutStart: number,
    size: number,
    viewportSize: number,
    handleStart: number,
    handleSize: number,
    currentOffset: number,
  ): [number, number] {
    // 先尝试把整个弹窗限制在视口内
    const containMin = VIEWPORT_MARGIN - layoutStart;
    const containMax = viewportSize - VIEWPORT_MARGIN - (layoutStart + size);

    if (containMin <= containMax) {
      return [containMin, containMax];
    }

    // 弹窗比视口还大时，至少让拖动手柄留在视口内
    const handleViewportStart = layoutStart + handleStart;
    const handleMin = VIEWPORT_MARGIN - handleViewportStart;
    const handleMax =
      viewportSize - VIEWPORT_MARGIN - (handleViewportStart + handleSize);

    if (handleMin <= handleMax) {
      return [handleMin, handleMax];
    }

    // 手柄本身都放不下：这个方向禁止拖动，保持当前位置
    return [currentOffset, currentOffset];
  }

  function computeBounds(panelEl: HTMLElement, handleEl: HTMLElement): Bounds {
    const rect = panelEl.getBoundingClientRect();
    const handleRect = handleEl.getBoundingClientRect();
    const doc = panelEl.ownerDocument;
    const viewportWidth = doc.documentElement.clientWidth;
    const viewportHeight = doc.documentElement.clientHeight;
    const { x, y } = offset.value;

    const [minX, maxX] = getAxisBounds(
      rect.left - x,
      rect.width,
      viewportWidth,
      handleRect.left - rect.left,
      handleRect.width,
      x,
    );
    const [minY, maxY] = getAxisBounds(
      rect.top - y,
      rect.height,
      viewportHeight,
      handleRect.top - rect.top,
      handleRect.height,
      y,
    );

    return { minX, maxX, minY, maxY };
  }

  function clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max);
  }

  function removeDragListeners(panelEl: HTMLElement) {
    panelEl.removeEventListener('pointermove', onPointerMove);
    panelEl.removeEventListener('pointerup', onPointerUp);
    panelEl.removeEventListener('pointercancel', onPointerUp);
    panelEl.removeEventListener('lostpointercapture', onLostPointerCapture);
  }

  function finishDrag() {
    if (!session) {
      return;
    }
    const { panel: panelEl, pointerId } = session;
    session = null;
    dragging.value = false;
    removeDragListeners(panelEl);
    if (
      typeof panelEl.hasPointerCapture === 'function' &&
      panelEl.hasPointerCapture(pointerId)
    ) {
      try {
        panelEl.releasePointerCapture(pointerId);
      } catch {
        // 元素已脱离文档时 release 可能抛错，忽略即可
      }
    }
  }

  function onPointerDown(e: PointerEvent) {
    if (!enabled.value || !toValue(options.open) || session) {
      return;
    }
    // 只响应主指针的鼠标左键 / 触摸 / 笔
    if (e.button !== 0 || !e.isPrimary || e.defaultPrevented) {
      return;
    }

    const panelEl = options.panel.value;
    if (!panelEl) {
      return;
    }

    const target = e.target as Element | null;
    const handleEl = target?.closest?.(handleSelector.value);
    if (!handleEl || !panelEl.contains(handleEl)) {
      return;
    }
    // 点击标题里的按钮、链接、输入框等交互元素时不触发拖动
    if (target?.closest?.(INTERACTIVE_SELECTOR)) {
      return;
    }

    const bounds = computeBounds(panelEl, handleEl as HTMLElement);
    const currentOffset = offset.value;

    session = {
      pointerId: e.pointerId,
      handle: handleEl as HTMLElement,
      panel: panelEl,
      startX: e.clientX,
      startY: e.clientY,
      startOffsetX: currentOffset.x,
      startOffsetY: currentOffset.y,
      // 起始位置可能因为布局（如弹窗高于视口）本身就在边界之外，
      // 扩展边界包含起始位置，避免第一次拖动时发生跳动
      minX: Math.min(bounds.minX, currentOffset.x),
      maxX: Math.max(bounds.maxX, currentOffset.x),
      minY: Math.min(bounds.minY, currentOffset.y),
      maxY: Math.max(bounds.maxY, currentOffset.y),
    };

    dragging.value = true;
    e.preventDefault();

    try {
      panelEl.setPointerCapture(e.pointerId);
    } catch {
      // 不支持 pointer capture 时仍可通过元素内的 pointermove 拖动
    }

    panelEl.addEventListener('pointermove', onPointerMove);
    panelEl.addEventListener('pointerup', onPointerUp);
    panelEl.addEventListener('pointercancel', onPointerUp);
    panelEl.addEventListener('lostpointercapture', onLostPointerCapture);
  }

  function onPointerMove(e: PointerEvent) {
    if (!session || e.pointerId !== session.pointerId) {
      return;
    }

    const nextX = clamp(
      session.startOffsetX + (e.clientX - session.startX),
      session.minX,
      session.maxX,
    );
    const nextY = clamp(
      session.startOffsetY + (e.clientY - session.startY),
      session.minY,
      session.maxY,
    );

    if (nextX !== offset.value.x || nextY !== offset.value.y) {
      offset.value = { x: nextX, y: nextY };
    }
    e.preventDefault();
  }

  function onPointerUp(e: PointerEvent) {
    if (!session || e.pointerId !== session.pointerId) {
      return;
    }
    finishDrag();
  }

  function onLostPointerCapture(e: PointerEvent) {
    if (!session || e.pointerId !== session.pointerId) {
      return;
    }
    finishDrag();
  }

  function onWindowResize() {
    if (!enabled.value) {
      return;
    }
    const panelEl = options.panel.value;
    if (!panelEl) {
      return;
    }

    const handleEl = session?.handle ?? getHandle(panelEl);
    if (!handleEl) {
      return;
    }

    const bounds = computeBounds(panelEl, handleEl);

    if (session) {
      session.minX = Math.min(bounds.minX, offset.value.x);
      session.maxX = Math.max(bounds.maxX, offset.value.x);
      session.minY = Math.min(bounds.minY, offset.value.y);
      session.maxY = Math.max(bounds.maxY, offset.value.y);
      return;
    }

    // 未拖动过时不修正初始位置（初始位置可能本身就是视口外的合法布局）
    if (offset.value.x === 0 && offset.value.y === 0) {
      return;
    }

    const nextX = clamp(offset.value.x, bounds.minX, bounds.maxX);
    const nextY = clamp(offset.value.y, bounds.minY, bounds.maxY);
    if (nextX !== offset.value.x || nextY !== offset.value.y) {
      offset.value = { x: nextX, y: nextY };
    }
  }

  // 面板挂载后监听 pointerdown、resize 与窗口失焦
  watch(
    options.panel,
    (panelEl, _, onCleanup) => {
      if (!panelEl) {
        return;
      }
      const view = panelEl.ownerDocument.defaultView;
      panelEl.addEventListener('pointerdown', onPointerDown);
      view?.addEventListener('resize', onWindowResize);
      view?.addEventListener('blur', finishDrag);

      onCleanup(() => {
        panelEl.removeEventListener('pointerdown', onPointerDown);
        view?.removeEventListener('resize', onWindowResize);
        view?.removeEventListener('blur', finishDrag);
        if (session?.panel === panelEl) {
          finishDrag();
        }
      });
    },
    { immediate: true },
  );

  // 关闭（或销毁）后结束拖动；仅在重新打开时复位位置，
  // 避免关闭动画过程中弹窗跳回初始位置
  watch(
    () => toValue(options.open),
    (open) => {
      if (open) {
        finishDrag();
        resetOffset();
      } else {
        finishDrag();
      }
    },
    { immediate: true },
  );

  // 拖动过程中将 draggable 改为 false 时立即结束拖动
  watch(enabled, (value) => {
    if (!value) {
      finishDrag();
    }
  });

  return {
    dragging,
    offset,
    reset: resetOffset,
  };
}

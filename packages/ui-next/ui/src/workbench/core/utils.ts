import type { VNode } from 'vue';

import type { WorkbenchContent } from '../types';

import { cloneVNode, createTextVNode, h } from 'vue';

let uid = 0;

export function uniqueId(prefix = ''): string {
  const id = `${Date.now().toString(36)}${(uid++).toString(36)}`;
  return prefix ? `${prefix}-${id}` : id;
}

/**
 * Render arbitrary widget content with framework props. Strings are rendered
 * as text (the original implementation passed them to `h` as an element tag).
 */
export function createContent(
  content: undefined | WorkbenchContent,
  extraProps?: Record<string, any>,
): null | VNode {
  if (content === undefined || content === null) return null;
  if (typeof content === 'string') {
    return createTextVNode(content);
  }
  if (typeof content === 'object' && 'type' in content) {
    return cloneVNode(content as VNode, extraProps);
  }
  return h(content as any, extraProps);
}

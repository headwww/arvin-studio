import type { Ref } from 'vue';

import type { ViewMode } from '../types';

import { ref } from 'vue';

export interface IPane {
  setViewMode: (mode: ViewMode) => void;
  viewMode: Ref<ViewMode>;
}

export function usePane(
  defaultViewMode: ViewMode = 'DockPinned',
  onChange?: (mode: ViewMode) => void,
): IPane {
  const viewMode = ref<ViewMode>(defaultViewMode);

  function setViewMode(mode: ViewMode) {
    viewMode.value = mode;
    onChange?.(mode);
  }

  return {
    viewMode,
    setViewMode,
  };
}

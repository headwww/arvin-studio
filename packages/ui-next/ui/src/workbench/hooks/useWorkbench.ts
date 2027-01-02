import type { WorkbenchController } from '../core/skeleton';
import type { WorkbenchOptions } from '../types';

import { useSkeleton } from '../core/skeleton';

export type { WorkbenchController };

/**
 * Create an isolated Workbench controller. Register widgets on the returned
 * controller and pass it to `<Workbench :controller="controller" />`.
 */
export function useWorkbench(options?: WorkbenchOptions): WorkbenchController {
  return useSkeleton(options);
}

import type { AsGanttConstructor, AsGanttPrivateMethods } from '../../gantt';
import type {
  AsTableConstructor,
  AsTableMethods,
  AsTablePrivateMethods,
} from './table';

declare module '@arvin-studio/core' {
  export namespace AsGlobalHooksHandles {
    export interface HookOptions {
      setupGantt?(
        $grid: AsGanttConstructor & AsGanttPrivateMethods,
      ): Record<string, any> | void;
      setupTable?(
        $table: AsTableConstructor &
          AsTableMethods &
          AsTablePrivateMethods<any>,
      ): Record<string, any> | void;
    }
  }
}

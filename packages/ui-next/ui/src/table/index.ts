import Column from './column';
import Colgroup from './group';
import { Table } from './table';

(Table as any).install = (app: any) => {
  app.component(Table.name, Table);
  app.component(Column.name, Column);
  app.component(Colgroup.name, Colgroup);
};
export { Colgroup, Column };
export type { TableLocale } from './locale';
export type {
  AsColumnDefines,
  AsColumnEmits,
  AsColumnProps,
  AsColumnPropTypes,
  AsColumnSlots,
  AsColumnSlotTypes,
} from './types/column';
export type {
  AsTableConstructor,
  AsTableDefines,
  AsTableEmits,
  AsTableEventProps,
  AsTableEvents,
  AsTableInstance,
  AsTableListeners,
  AsTableMethods,
  AsTablePrivateComputed,
  AsTablePrivateMethods,
  AsTablePrivateRef,
  AsTableProps,
  AsTablePropTypes,
  AsTableSlots,
  AsTableSlotTypes,
} from './types/table';
export default Table;

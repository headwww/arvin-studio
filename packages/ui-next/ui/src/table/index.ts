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
  AsColumnSlotTypes,
  AsColumnSlots,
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
  AsTableSlotTypes,
  AsTableSlots,
} from './types/table';
export default Table;

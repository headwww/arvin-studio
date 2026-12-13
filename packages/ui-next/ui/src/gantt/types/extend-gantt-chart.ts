import type { VNode } from 'vue';

import type {
  AsTableConstructor,
  AsTablePrivateMethods,
} from '../../table/types/table';
import type {
  AsGanttConstructor,
  AsGanttDefines,
  AsGanttPrivateMethods,
  AsGanttPropTypes,
} from './gantt';
import type {
  AsGanttViewConstructor,
  AsGanttViewPrivateMethods,
} from './gantt-view';

export interface AsGanttExtendChartMethods<D = any> {
  /**
   * 添加任务依赖线
   */
  addTaskLink(
    link: AsGanttPropTypes.Link | AsGanttPropTypes.Links,
  ): Promise<{ links: AsGanttDefines.LinkConfObj<D>[] }>;
  /**
   * 清除所有任务依赖线
   */
  clearTaskLinks(): Promise<void>;
  /**
   * 获取该任务已关联依赖线的任务关系信息
   */
  getTaskLinkInfo(rowOrRowid: any): AsGanttDefines.LinkInfoObj<D>;
  /**
   * 获取任务依赖线
   */
  getTaskLinks(): AsGanttDefines.LinkConfObj<D>[];
  /**
   * 移除任务依赖线
   */
  removeTaskLink(
    fromOrLink:
      | number
      | Partial<AsGanttPropTypes.Link>
      | Partial<AsGanttPropTypes.Link>[]
      | string,
  ): Promise<{ links: AsGanttDefines.LinkConfObj<D>[] }>;
  /**
   * 设置任务依赖线
   */
  setTaskLinks(links: AsGanttPropTypes.Links): Promise<void>;
}

export interface AsGanttExtendChartPrivateMethods<D = any> {
  /**
   * 内部方法
   * @private
   */
  handleTableLinks(): void;
  /**
   * 内部方法
   * @private
   */
  handleTaskBarModnEvent(
    evnt: MouseEvent,
    params: {
      $gantt: AsGanttConstructor<D> & AsGanttPrivateMethods<D>;
      row: D;
      scaleType: AsGanttDefines.ColumnScaleType;
    },
  ): void;
  /**
   * 内部方法
   * @private
   */
  handleTaskBarResizeEndMousedownEvent(evnt: MouseEvent): void;
  /**
   * 内部方法
   * @private
   */
  handleTaskBarResizeStartMousedownEvent(evnt: MouseEvent): void;
  /**
   * @private
   */
  handleTaskCreateLinkEndMousedownEvent(evnt: MouseEvent): void;
  /**
   * 内部方法
   * @private
   */
  handleTaskCreateLinkPointMouseoutEvent(evnt: MouseEvent): void;
  /**
   * 内部方法
   * @private
   */
  handleTaskCreateLinkPointMouseoverEvent(evnt: MouseEvent): void;
  /**
   * 内部方法
   * @private
   */
  handleTaskCreateLinkStartMousedownEvent(evnt: MouseEvent): void;
  /**
   * 内部方法
   * @private
   */
  handleTaskLoadLinks(links: AsGanttPropTypes.Links): Promise<void>;
  /**
   * 内部方法
   * @private
   */
  handleUpTaskLinkData(): void;
  /**
   * 内部方法
   * @private
   */
  handleUpTaskLinkStyle(
    $xeGanttView: AsGanttViewConstructor & AsGanttViewPrivateMethods,
  ): void;
  /**
   * 内部方法
   * @private
   */
  renderGanttTaskChartAfters(): VNode[];
  /**
   * 内部方法
   * @private
   */
  renderGanttTaskChartBefores(): VNode[];
  /**
   * 内部方法
   * @private
   */
  renderGanttTkBarCont(
    params: {
      $gantt: AsGanttConstructor<D> & AsGanttPrivateMethods<D>;
      $rowIndex: number;
      _rowIndex: number;
      row: D;
      rowIndex: number;
      scaleType: AsGanttDefines.ColumnScaleType;
      source: string;
      type: string;
    },
    renderParams: {
      $gantt: AsGanttConstructor<D> & AsGanttPrivateMethods<D>;
      $table: AsTableConstructor<D> & AsTablePrivateMethods<D>;
      rowid: string;
    },
  ): VNode[];
}

declare module './gantt' {
  export interface GanttInternalData {
    trialElem?: HTMLElement | null;
  }

  export interface AsGanttMethods<
    D = any,
  > extends AsGanttExtendChartMethods<D> {}
  export interface AsGanttPrivateMethods<
    D = any,
  > extends AsGanttExtendChartPrivateMethods<D> {}
}

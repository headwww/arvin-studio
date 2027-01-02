import type { WidgetBaseConfig } from '../types';
import type { ISkeleton } from './skeleton';
import type { IWidget } from './widget';
import type { IWidgetContainer } from './widget-container';

export interface IArea<
  C extends WidgetBaseConfig = WidgetBaseConfig,
  W extends IWidget = IWidget,
> {
  add(config: C | W): W;
  container: IWidgetContainer<W, C | W>;
}

export function useArea<
  C extends WidgetBaseConfig = any,
  W extends IWidget = IWidget,
>(
  skeleton: Pick<ISkeleton, 'createContainer'>,
  name: string,
  handle: (item: C | W, container: IWidgetContainer<W, C | W>) => W,
): IArea<C, W> {
  const container = skeleton.createContainer(name, handle);

  function add(config: C | W): W {
    return container.add(config);
  }

  return { add, container };
}

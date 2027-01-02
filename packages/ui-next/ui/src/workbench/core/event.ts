export type WorkbenchEventHandler<T = unknown> = (payload: T) => void;

interface ListenerRecord {
  handler: (payload: unknown) => void;
  once: boolean;
  pattern: string;
  regex: RegExp;
}

/**
 * Convert an EventEmitter2-style colon-delimited pattern to a regular
 * expression. `*` matches one segment and `**` matches any number of
 * segments.
 */
function compilePattern(pattern: string): RegExp {
  const body = pattern
    .split(':')
    .map((segment) => {
      if (segment === '**') {
        return '(?:[^:]+(?::[^:]+)*)?';
      }
      if (segment === '*') {
        return '[^:]+';
      }
      return segment.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
    })
    .join(':');
  return new RegExp(`^${body}$`);
}

export interface WorkbenchEventBus {
  dispose(): void;
  emit<T = unknown>(event: string, payload?: T): void;
  emitGlobal<T = unknown>(event: string, payload?: T): void;
  off<T = unknown>(event: string, handler: WorkbenchEventHandler<T>): void;
  offGlobal<T = unknown>(
    event: string,
    handler: WorkbenchEventHandler<T>,
  ): void;
  on<T = unknown>(event: string, handler: WorkbenchEventHandler<T>): () => void;
  once<T = unknown>(
    event: string,
    handler: WorkbenchEventHandler<T>,
  ): () => void;
  onGlobal<T = unknown>(
    event: string,
    handler: WorkbenchEventHandler<T>,
  ): () => void;
  onGlobalOnce<T = unknown>(
    event: string,
    handler: WorkbenchEventHandler<T>,
  ): () => void;
  removeAllListeners(): void;
  waitForGlobal<T = unknown>(event: string, timeoutMs?: number): Promise<T>;
}

/**
 * Instance-local event bus. Unlike the original Layplux module-level global
 * emitter, every Workbench owns its listeners, so multiple workbenches on a
 * page cannot leak events into each other. Wildcards use the same `:` syntax
 * as the original EventEmitter2 setup.
 */
export function createWorkbenchEventBus(): WorkbenchEventBus {
  let listeners: ListenerRecord[] = [];

  function add<T>(
    event: string,
    handler: WorkbenchEventHandler<T>,
    once: boolean,
  ): () => void {
    const record: ListenerRecord = {
      pattern: event,
      regex: compilePattern(event),
      handler: handler as (payload: unknown) => void,
      once,
    };
    listeners.push(record);
    return () => {
      listeners = listeners.filter((item) => item !== record);
    };
  }

  function remove<T>(event: string, handler?: WorkbenchEventHandler<T>) {
    listeners = listeners.filter(
      (item) =>
        !(
          item.pattern === event &&
          (!handler || item.handler === (handler as unknown))
        ),
    );
  }

  const event: WorkbenchEventBus = {
    emit<T>(name: string, payload?: T) {
      const snapshot = listeners.slice();
      snapshot.forEach((record) => {
        if (!record.regex.test(name)) return;
        if (record.once) {
          listeners = listeners.filter((item) => item !== record);
        }
        record.handler(payload);
      });
    },
    on<T>(name: string, handler: WorkbenchEventHandler<T>) {
      return add(name, handler, false);
    },
    off<T>(name: string, handler: WorkbenchEventHandler<T>) {
      remove(name, handler);
    },
    once<T>(name: string, handler: WorkbenchEventHandler<T>) {
      return add(name, handler, true);
    },
    emitGlobal<T>(name: string, payload?: T) {
      event.emit(name, payload);
    },
    onGlobal<T>(name: string, handler: WorkbenchEventHandler<T>) {
      return add(name, handler, false);
    },
    offGlobal<T>(name: string, handler: WorkbenchEventHandler<T>) {
      remove(name, handler);
    },
    onGlobalOnce<T>(name: string, handler: WorkbenchEventHandler<T>) {
      return add(name, handler, true);
    },
    waitForGlobal<T>(name: string, timeoutMs?: number): Promise<T> {
      return new Promise<T>((resolve, reject) => {
        let unsubscribe: (() => void) | undefined;
        let timer: ReturnType<typeof setTimeout> | undefined;
        unsubscribe = add<T>(
          name,
          (payload) => {
            if (timer) clearTimeout(timer);
            unsubscribe = undefined;
            resolve(payload);
          },
          true,
        );
        if (timeoutMs) {
          timer = setTimeout(() => {
            unsubscribe?.();
            reject(
              new Error(
                `[Workbench] Timeout waiting for "${name}" after ${timeoutMs}ms`,
              ),
            );
          }, timeoutMs);
        }
      });
    },
    removeAllListeners() {
      listeners = [];
    },
    dispose() {
      listeners = [];
    },
  };

  return event;
}

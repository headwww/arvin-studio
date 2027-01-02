export interface FocusableConfig {
  modal?: boolean;
  onActive?: () => void;
  onBlur?: () => void;
  onEsc?: () => void;
  onSave?: () => boolean | void;
  range: ((e: MouseEvent) => boolean) | HTMLElement;
}

export class Focusable {
  readonly isModal?: boolean;

  constructor(
    private tracker: FocusTracker,
    private config: FocusableConfig,
  ) {
    this.isModal = config.modal ?? false;
  }

  active() {
    this.tracker.internalActiveItem(this);
  }

  internalCheckInRange(e: MouseEvent) {
    const { range } = this.config;
    if (!range) return false;
    if (typeof range === 'function') return range(e);
    return range.contains(e.target as Node);
  }

  internalTriggerActive() {
    this.config.onActive?.();
  }

  internalTriggerBlur() {
    this.config.onBlur?.();
  }

  internalTriggerEsc() {
    this.config.onEsc?.();
  }

  internalTriggerSave() {
    if (this.config.onSave) {
      this.config.onSave();
      return true;
    }
    return false;
  }

  purge() {
    this.tracker.internalSuspenseItem(this);
  }

  setRange(range: ((e: MouseEvent) => boolean) | HTMLElement) {
    this.config.range = range;
  }

  suspense() {
    this.tracker.internalSuspenseItem(this);
  }
}

/**
 * Tracks active widgets/panels for one Workbench instance. A modal layer
 * prevents non-modal focus changes from dismissing it.
 */
export class FocusTracker {
  get first() {
    return this.actives[0];
  }

  // eslint-disable-next-line unicorn/consistent-class-member-order
  private actives: Focusable[] = [];

  private disposed = false;

  private disposers = new Set<() => void>();

  private modals: Array<{
    checkDown: (e: MouseEvent) => boolean;
    checkOpen: () => boolean;
  }> = [];

  addModal(checkDown: (e: MouseEvent) => boolean, checkOpen: () => boolean) {
    this.modals.push({ checkDown, checkOpen });
  }

  create(config: FocusableConfig): Focusable {
    return new Focusable(this, config);
  }

  /** Remove document listeners and focus state. Safe to call more than once. */
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    Array.from(this.disposers).forEach((dispose) => dispose());
    this.actives = [];
    this.modals = [];
  }

  execEsc() {
    const { first } = this;
    if (first) {
      this.internalSuspenseItem(first);
      first.internalTriggerEsc();
    }
  }

  execSave() {
    if (this.checkModalOpen()) return;
    if (this.first) this.first.internalTriggerSave();
  }

  internalActiveItem(item: Focusable) {
    if (this.disposed) return;
    const first = this.actives[0];
    if (first === item) return;
    const i = this.actives.indexOf(item);
    if (i !== -1) this.actives.splice(i, 1);
    this.actives.unshift(item);
    if (!item.isModal && first) first.internalTriggerBlur();
    item.internalTriggerActive();
  }

  internalSuspenseItem(item: Focusable) {
    const i = this.actives.indexOf(item);
    if (i !== -1) {
      this.actives.splice(i, 1);
      this.first?.internalTriggerActive();
    }
  }

  mount(win: Window) {
    const checkDown = (e: MouseEvent) => {
      const { first } = this;
      if (first && !first.internalCheckInRange(e)) {
        this.internalSuspenseItem(first);
        first.internalTriggerBlur();
      }
    };
    win.document.addEventListener('click', checkDown, { capture: true });
    const cleanup = () => {
      win.document.removeEventListener('click', checkDown, true);
      this.disposers.delete(cleanup);
    };
    this.disposers.add(cleanup);
    return cleanup;
  }

  private checkModalOpen(): boolean {
    return this.modals.some((item) => item.checkOpen());
  }
}

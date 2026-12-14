export type TerminalStatus = 'TYPING' | 'READY';

export interface TerminalDisplayState {
  targetTitle: string;
  visibleTitle: string;
  subtitle: string;
  status: TerminalStatus;
}

export interface TypingTimerAdapter {
  setTimeout: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimeout: (id: ReturnType<typeof setTimeout>) => void;
}

export interface TypingEngineOptions {
  initialPauseMs?: number;
  charIntervalMs?: number;
  restoreDelayMs?: number;
  reducedMotion?: boolean;
  timers?: TypingTimerAdapter;
  onChange: (state: TerminalDisplayState) => void;
}

/**
 * Deterministic typing controller for the console lid display.
 * Guarantees:
 * - Cancels any active timers immediately on a new target (zero interleaving)
 * - Ignores duplicate requests for the currently active target title
 * - Restores the welcome message after 350ms unless suppressed (focus/dialog)
 * - Renders immediately when prefers-reduced-motion is enabled
 */
export class TerminalTypingEngine {
  private readonly initialPauseMs: number;
  private readonly charIntervalMs: number;
  private readonly restoreDelayMs: number;
  private readonly timers: TypingTimerAdapter;
  private readonly onChange: (state: TerminalDisplayState) => void;
  private reducedMotion: boolean;

  private activeTimer: ReturnType<typeof setTimeout> | null = null;
  private restoreTimer: ReturnType<typeof setTimeout> | null = null;
  private state: TerminalDisplayState;
  private destroyed = false;

  constructor(welcomeTitle: string, welcomeSubtitle: string, options: TypingEngineOptions) {
    this.initialPauseMs = options.initialPauseMs ?? 350;
    this.charIntervalMs = options.charIntervalMs ?? 110;
    this.restoreDelayMs = options.restoreDelayMs ?? 350;
    this.reducedMotion = options.reducedMotion ?? false;
    this.timers = options.timers ?? {
      setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
      clearTimeout: (id) => globalThis.clearTimeout(id),
    };
    this.onChange = options.onChange;

    this.state = {
      targetTitle: welcomeTitle,
      visibleTitle: this.reducedMotion ? welcomeTitle : '',
      subtitle: welcomeSubtitle,
      status: this.reducedMotion ? 'READY' : 'TYPING',
    };
  }

  public getState(): TerminalDisplayState {
    return { ...this.state };
  }

  public setReducedMotion(enabled: boolean): void {
    this.reducedMotion = enabled;
    if (enabled && this.state.visibleTitle !== this.state.targetTitle) {
      this.cancelTypingTimer();
      this.state = {
        ...this.state,
        visibleTitle: this.state.targetTitle,
        status: 'READY',
      };
      this.emit();
    }
  }

  /** Starts initial welcome reveal with 350ms caret pause before typing. */
  public startInitialReveal(welcomeTitle: string, welcomeSubtitle: string): void {
    if (this.destroyed) return;
    this.cancelAllTimers();

    if (this.reducedMotion) {
      this.state = {
        targetTitle: welcomeTitle,
        visibleTitle: welcomeTitle,
        subtitle: welcomeSubtitle,
        status: 'READY',
      };
      this.emit();
      return;
    }

    this.state = {
      targetTitle: welcomeTitle,
      visibleTitle: '',
      subtitle: welcomeSubtitle,
      status: 'TYPING',
    };
    this.emit();

    this.activeTimer = this.timers.setTimeout(() => {
      this.activeTimer = null;
      this.stepType(welcomeTitle, 0);
    }, this.initialPauseMs);
  }

  /** Requests a new screen title & supporting line (e.g., hovering or focusing a key). */
  public requestTarget(title: string, subtitle: string): void {
    if (this.destroyed) return;
    this.cancelRestoreTimer();

    // Ignore duplicate triggers for the already-active title
    if (this.state.targetTitle === title) {
      if (this.state.subtitle !== subtitle) {
        this.state = { ...this.state, subtitle };
        this.emit();
      }
      return;
    }

    this.cancelTypingTimer();

    if (this.reducedMotion) {
      this.state = {
        targetTitle: title,
        visibleTitle: title,
        subtitle,
        status: 'READY',
      };
      this.emit();
      return;
    }

    this.state = {
      targetTitle: title,
      visibleTitle: '',
      subtitle,
      status: 'TYPING',
    };
    this.emit();

    this.stepType(title, 0);
  }

  /** Schedules restoring the welcome message after 350ms unless cancelled or blocked. */
  public scheduleRestore(
    welcomeTitle: string,
    welcomeSubtitle: string,
    shouldRestore: () => boolean,
  ): void {
    if (this.destroyed) return;
    this.cancelRestoreTimer();

    this.restoreTimer = this.timers.setTimeout(() => {
      this.restoreTimer = null;
      if (this.destroyed || !shouldRestore()) return;
      this.requestTarget(welcomeTitle, welcomeSubtitle);
    }, this.restoreDelayMs);
  }

  public cancelRestore(): void {
    this.cancelRestoreTimer();
  }

  public destroy(): void {
    this.destroyed = true;
    this.cancelAllTimers();
  }

  private stepType(target: string, nextIndex: number): void {
    if (this.destroyed || this.state.targetTitle !== target) return;

    const charCount = nextIndex + 1;
    if (charCount >= target.length) {
      this.state = {
        ...this.state,
        visibleTitle: target,
        status: 'READY',
      };
      this.emit();
      return;
    }

    this.state = {
      ...this.state,
      visibleTitle: target.slice(0, charCount),
      status: 'TYPING',
    };
    this.emit();

    this.activeTimer = this.timers.setTimeout(() => {
      this.activeTimer = null;
      this.stepType(target, charCount);
    }, this.charIntervalMs);
  }

  private cancelTypingTimer(): void {
    if (this.activeTimer !== null) {
      this.timers.clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }
  }

  private cancelRestoreTimer(): void {
    if (this.restoreTimer !== null) {
      this.timers.clearTimeout(this.restoreTimer);
      this.restoreTimer = null;
    }
  }

  private cancelAllTimers(): void {
    this.cancelTypingTimer();
    this.cancelRestoreTimer();
  }

  private emit(): void {
    this.onChange({ ...this.state });
  }
}

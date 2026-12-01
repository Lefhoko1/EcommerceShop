/**
 * VIEWMODEL CORE — framework-agnostic observable base class.
 *
 * Rules for every ViewModel in this project:
 *  1. No React, DOM or router imports. ViewModels are plain TypeScript and unit-testable in Node.
 *  2. State is immutable; it changes only through `setState`, which notifies subscribers.
 *  3. Views read `state` / computed getters and invoke commands (public methods). They never mutate state.
 *  4. Constructors are side-effect free. Subscriptions and data loading happen in `onActivate`,
 *     whose returned cleanup runs on `deactivate` (when the View unmounts).
 */
export type Listener = () => void;
export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

export abstract class ViewModel<S extends object> {
  private currentState: S;
  private readonly listeners = new Set<Listener>();
  private cleanups: Array<() => void> = [];
  private activeFlag = false;

  protected constructor(initialState: S) {
    this.currentState = initialState;
  }

  get state(): Readonly<S> {
    return this.currentState;
  }

  /** Subscribe to state changes. Arrow function so it can be passed by reference. */
  readonly subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  /** Snapshot accessor for external-store bindings (e.g. React's useSyncExternalStore). */
  readonly getSnapshot = (): Readonly<S> => this.currentState;

  get isActive(): boolean {
    return this.activeFlag;
  }

  /** Starts the ViewModel. Returns a function that deactivates it. Safe to call repeatedly. */
  activate(): () => void {
    if (!this.activeFlag) {
      this.activeFlag = true;
      const cleanup = this.onActivate();
      if (cleanup) this.cleanups.push(cleanup);
    }
    return () => this.deactivate();
  }

  deactivate(): void {
    if (!this.activeFlag) return;
    this.activeFlag = false;
    const cleanups = this.cleanups;
    this.cleanups = [];
    cleanups.forEach((fn) => fn());
  }

  /** Override to load data or subscribe to model services. */
  protected onActivate(): void | (() => void) {}

  /** Register additional cleanup to run on deactivate (timers, subscriptions). */
  protected addCleanup(fn: () => void): void {
    this.cleanups.push(fn);
  }

  protected setState(patch: Partial<S> | ((state: Readonly<S>) => Partial<S>)): void {
    const changes = typeof patch === 'function' ? patch(this.currentState) : patch;
    this.currentState = { ...this.currentState, ...changes };
    this.listeners.forEach((listener) => listener());
  }
}

/** Formats unknown thrown values into user-facing messages. */
export const toErrorMessage = (error: unknown, fallback = 'Something went wrong. Please try again.'): string =>
  error instanceof Error && error.message ? error.message : fallback;

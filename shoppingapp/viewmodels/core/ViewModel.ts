/**
 * VIEWMODEL CORE — framework-agnostic observable base class.
 *
 * Rules for every ViewModel:
 *  1. No React, Next.js or DOM imports — ViewModels are plain TypeScript, unit-tested in Node.
 *  2. State is immutable and changes only through `setState`, which notifies subscribers.
 *  3. Views read `state` and computed getters, and call commands (public arrow methods).
 *  4. Constructors are side-effect free and must not read storage, so the server render and
 *     the first client render match. Loading and subscriptions start in `onActivate()`.
 *     With Next's cacheComponents, hidden routes are deactivated and re-activated on return.
 */
export type Listener = () => void;

export abstract class ViewModel<S extends object> {
  private current: S;
  private readonly listeners = new Set<Listener>();
  private cleanups: Array<() => void> = [];
  private active = false;

  protected constructor(initial: S) {
    this.current = initial;
  }

  get state(): Readonly<S> {
    return this.current;
  }

  readonly subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  readonly getSnapshot = (): Readonly<S> => this.current;

  get isActive(): boolean {
    return this.active;
  }

  /** Starts the ViewModel; returns a function that stops it. Idempotent. */
  activate(): () => void {
    if (!this.active) {
      this.active = true;
      const cleanup = this.onActivate();
      if (cleanup) this.cleanups.push(cleanup);
    }
    return () => this.deactivate();
  }

  deactivate(): void {
    if (!this.active) return;
    this.active = false;
    const cleanups = this.cleanups;
    this.cleanups = [];
    cleanups.forEach((fn) => fn());
  }

  protected onActivate(): void | (() => void) {}

  protected addCleanup(fn: () => void): void {
    this.cleanups.push(fn);
  }

  protected setState(patch: Partial<S> | ((s: Readonly<S>) => Partial<S>)): void {
    const changes = typeof patch === 'function' ? patch(this.current) : patch;
    this.current = { ...this.current, ...changes };
    this.listeners.forEach((l) => l());
  }
}

export const errorMessage = (error: unknown, fallback = 'Something went wrong.'): string =>
  error instanceof Error && error.message ? error.message : fallback;

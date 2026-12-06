import { createRun, elapsedSeconds, isFinished, pickOutcome, settle, stateAt } from "@/modules/match/utils/engine";
import { getSettings } from "@/modules/settings/utils/settings";
import type { MatchRun, MatchSpec, Result, RunState } from "@/modules/match/types/match";

export type MatchSnapshot = {
  run: MatchRun | null;
  /** Live state while the round is running. */
  state: RunState | null;
  /** Set once the round has finished. */
  result: Result | null;
  /** The person has opened or dismissed the finished result, so the call to action can go back to normal. */
  seen: boolean;
};

const IDLE: MatchSnapshot = { run: null, state: null, result: null, seen: false };

/**
 * Owns the one order that is matching right now. It drives its own animation frame loop only while subscribers
 * exist and a round is running, and hands React a fresh snapshot per frame through `useSyncExternalStore`.
 */
export class MatchStore {
  private snap: MatchSnapshot = IDLE;
  private listeners = new Set<() => void>();
  private raf = 0;
  private lastRetry = false;

  constructor(private readonly onFinish: (result: Result, run: MatchRun) => void) {}

  subscribe = (cb: () => void) => {
    this.listeners.add(cb);
    this.schedule();
    return () => {
      this.listeners.delete(cb);
      if (!this.listeners.size) cancelAnimationFrame(this.raf);
    };
  };

  getSnapshot = (): MatchSnapshot => this.snap;
  getServerSnapshot = (): MatchSnapshot => IDLE;

  start(spec: MatchSpec, opts: { retry?: boolean; round?: number } = {}) {
    this.lastRetry = !!opts.retry;
    const run = createRun(spec, pickOutcome(opts.retry), { round: opts.round, waitMinutes: getSettings().wait, jupiter: getSettings().jup });
    this.snap = { run, state: stateAt(run, 0), result: null, seen: false };
    this.emit();
    this.schedule();
  }

  clear() {
    cancelAnimationFrame(this.raf);
    this.snap = IDLE;
    this.emit();
  }

  markSeen() {
    if (this.snap.result && !this.snap.seen) {
      this.snap = { ...this.snap, seen: true };
      this.emit();
    }
  }

  get retrying() {
    return this.lastRetry;
  }

  private schedule() {
    cancelAnimationFrame(this.raf);
    if (!this.snap.run || this.snap.result || !this.listeners.size) return;
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = () => {
    const run = this.snap.run;
    if (!run || this.snap.result) return;
    const t = elapsedSeconds(run);
    if (isFinished(run, t)) {
      const result = settle(run);
      this.snap = { run, state: stateAt(run, run.end + 1), result, seen: false };
      this.onFinish(result, run);
      this.emit();
      return;
    }
    this.snap = { ...this.snap, state: stateAt(run, t) };
    this.emit();
    this.raf = requestAnimationFrame(this.tick);
  };

  private emit() {
    this.listeners.forEach((l) => l());
  }
}

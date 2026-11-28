import {
  useEffect,
  useId,
  type DependencyList,
  type EffectCallback,
} from 'react';

export interface TrackedEffectOptions {
  /** Enable performance marks and logging. Defaults to true outside production. */
  enabled?: boolean;
  /** Output start/cleanup messages to the console. Defaults to true when enabled. */
  log?: boolean;
}

const isDev =
  typeof process !== 'undefined' && process.env
    ? process.env.NODE_ENV !== 'production'
    : true;

/**
 * Drop-in replacement for `useEffect` that logs when the effect starts and
 * cleans up, and records a `performance.measure` entry spanning its lifetime.
 *
 * @param effect  The effect callback, exactly as passed to `useEffect`.
 * @param deps    The dependency list, exactly as passed to `useEffect`.
 * @param name    A label used in console output and Performance entries.
 * @param options See {@link TrackedEffectOptions}.
 */
export const useTrackedEffect = (
  effect: EffectCallback,
  deps: DependencyList | undefined,
  name: string,
  options: TrackedEffectOptions = {}
) => {
  const { enabled = isDev, log = true } = options;
  const instanceId = useId();

  useEffect(() => {
    const canMeasure = enabled && typeof performance !== 'undefined';
    const startMark = `${name}-${instanceId}-start`;
    const cleanupMark = `${name}-${instanceId}-cleanup`;

    if (canMeasure) {
      if (log) console.log(`🚀 ${name} started`);
      performance.mark(startMark);
    }

    const cleanup = effect();

    return () => {
      if (canMeasure) {
        if (log) console.log(`🧹 ${name} cleaned up`);
        performance.mark(cleanupMark);

        try {
          performance.measure(`📊 Effect: ${name}`, startMark, cleanupMark);
        } catch {
          // Ignore if another tool called performance.clearMarks()
        } finally {
          performance.clearMarks(startMark);
          performance.clearMarks(cleanupMark);
        }
      }

      if (cleanup) cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
};

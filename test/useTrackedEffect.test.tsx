import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useTrackedEffect } from '../src';

describe('useTrackedEffect', () => {
  let logSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    performance.clearMeasures();
  });
  afterEach(() => logSpy.mockRestore());

  it('runs the effect and its cleanup', () => {
    const cleanup = vi.fn();
    const effect = vi.fn(() => cleanup);
    const { unmount } = renderHook(() => useTrackedEffect(effect, [], 'x'));
    expect(effect).toHaveBeenCalledTimes(1);
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('logs start/cleanup and records a measure', () => {
    const { unmount } = renderHook(() => useTrackedEffect(() => {}, [], 'fetchUser'));
    expect(logSpy).toHaveBeenCalledWith('🚀 fetchUser started');
    unmount();
    expect(logSpy).toHaveBeenCalledWith('🧹 fetchUser cleaned up');
    expect(performance.getEntriesByName('📊 Effect: fetchUser', 'measure')).toHaveLength(1);
  });

  it('re-runs when deps change', () => {
    const effect = vi.fn();
    const { rerender } = renderHook(({ id }) => useTrackedEffect(effect, [id], 'dep'), {
      initialProps: { id: 1 },
    });
    rerender({ id: 1 });
    rerender({ id: 2 });
    expect(effect).toHaveBeenCalledTimes(2);
    expect(performance.getEntriesByName('📊 Effect: dep', 'measure')).toHaveLength(1);
  });

  it('respects log: false', () => {
    const { unmount } = renderHook(() => useTrackedEffect(() => {}, [], 'quiet', { log: false }));
    unmount();
    expect(logSpy).not.toHaveBeenCalled();
    expect(performance.getEntriesByName('📊 Effect: quiet', 'measure')).toHaveLength(1);
  });

  it('does nothing extra when enabled: false', () => {
    const effect = vi.fn();
    const { unmount } = renderHook(() => useTrackedEffect(effect, [], 'off', { enabled: false }));
    unmount();
    expect(effect).toHaveBeenCalledTimes(1);
    expect(logSpy).not.toHaveBeenCalled();
    expect(performance.getEntriesByName('📊 Effect: off', 'measure')).toHaveLength(0);
  });
});

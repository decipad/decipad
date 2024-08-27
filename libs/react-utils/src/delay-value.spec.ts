import { toEqual } from 'vitest';
import { render } from '@testing-library/vue';
import { expect, describe, it } from 'vitest';
import { vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useDelayedTrue, useDelayedValue } from './delay-value';

it('can delay a `true` value, but go `false` instantly', async () => {
  vi.useFakeTimers();

  const renderedHook = renderHook(({ bool }) => useDelayedTrue(bool), {
    initialProps: { bool: false },
  });

  // Starts with `false`
  expect(renderedHook.result.current).toEqual(false);
  vi.advanceTimersByTime(10);
  expect(renderedHook.result.current).toEqual(false);
  await act(() => {
    vi.advanceTimersByTime(2000);
  });
  expect(renderedHook.result.current).toEqual(false);

  // Go `true`, later
  renderedHook.rerender({ bool: true });
  expect(renderedHook.result.current).toEqual(false);
  vi.advanceTimersByTime(10);
  expect(renderedHook.result.current).toEqual(false);
  await act(() => {
    vi.advanceTimersByTime(2000);
  });
  expect(renderedHook.result.current).toEqual(true);

  // Go `false`, now
  renderedHook.rerender({ bool: false });
  expect(renderedHook.result.current).toEqual(false);
});

it('can delay a value as well', async () => {
  vi.useFakeTimers();

  const { rerender, result } = renderHook(
    ({ value, bool }) => useDelayedValue(value, bool),
    { initialProps: { value: 1, bool: false } }
  );

  expect(result.current).toEqual(1);

  // Changes instantly when never seen something good
  rerender({ value: 2, bool: false });
  expect(result.current).toEqual(2);

  // Delays when `true`
  rerender({ value: 3, bool: true });
  expect(result.current).toEqual(2);
  await act(() => {
    vi.advanceTimersByTime(2000);
  });
  expect(result.current).toEqual(3);
});

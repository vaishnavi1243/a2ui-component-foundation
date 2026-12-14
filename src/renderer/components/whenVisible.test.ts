import { afterEach, describe, expect, it, vi } from 'vitest';
import { whenVisible } from './whenVisible';

type Callback = (entries: Array<{ isIntersecting: boolean }>) => void;

const stubObserver = () => {
  const state: { callback: Callback | null; disconnected: boolean } = {
    callback: null,
    disconnected: false,
  };
  class FakeObserver {
    constructor(callback: Callback) {
      state.callback = callback;
    }
    observe = vi.fn<(element: Element) => void>();
    disconnect = () => {
      state.disconnected = true;
    };
  }
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  return state;
};

describe('whenVisible', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('draws at once when there is no IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const draw = vi.fn<() => void>();
    whenVisible(document.createElement('div'), draw);
    expect(draw).toHaveBeenCalledTimes(1);
  });

  it('waits until the element is on screen, then draws once', () => {
    const state = stubObserver();
    const draw = vi.fn<() => void>();
    whenVisible(document.createElement('div'), draw);
    state.callback?.([{ isIntersecting: false }]);
    expect(draw).not.toHaveBeenCalled();
    state.callback?.([{ isIntersecting: true }]);
    expect(draw).toHaveBeenCalledTimes(1);
    expect(state.disconnected).toBe(true);
  });

  it('stops watching when cleaned up', () => {
    const state = stubObserver();
    const stop = whenVisible(document.createElement('div'), vi.fn<() => void>());
    stop();
    expect(state.disconnected).toBe(true);
  });
});

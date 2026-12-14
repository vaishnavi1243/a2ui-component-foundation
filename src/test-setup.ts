import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup());

// jsdom has no ResizeObserver; the chart hook only needs it to exist.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// ECharts measures text on a canvas; jsdom has none, so give it a measuring stub.
HTMLCanvasElement.prototype.getContext = (() => ({
  measureText: (text: string) => ({ width: text.length }),
  font: '',
})) as unknown as HTMLCanvasElement['getContext'];

// ECharts loads on first use (a dynamic import); under a busy parallel run the first load can exceed the 1 s default.
configure({ asyncUtilTimeout: 8000 });

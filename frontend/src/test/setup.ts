import '@testing-library/jest-dom/vitest';

const jsdomWindow = (
  globalThis as typeof globalThis & { jsdom?: { window: Window } }
).jsdom?.window;

if (!window.localStorage && jsdomWindow?.localStorage) {
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: jsdomWindow.localStorage,
  });
}

// jsdom has no ResizeObserver, and @dnd-kit/dom constructs one on import.
// Import this module FIRST in any spec that pulls in dnd-kit.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

(globalThis as any).ResizeObserver ??= ResizeObserverStub;

export {};

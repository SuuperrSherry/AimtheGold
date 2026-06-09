import "@testing-library/jest-dom/vitest";

if (typeof globalThis.localStorage === "undefined") {
  const storage = globalThis.jsdom?.window?.localStorage ?? window.localStorage;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: storage
  });
}

import '@testing-library/jest-dom/vitest';

// jsdom chưa có matchMedia, cần cho useTheme
if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
}

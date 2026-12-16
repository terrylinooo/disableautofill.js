import '@testing-library/jest-dom';

// Pretend to be Chrome. jsdom doesn't have the CSS namespace.
Object.defineProperty(navigator, 'vendor', { configurable: true, get: () => 'Google Inc.' });
Object.assign(globalThis, { CSS: { supports: () => true } });

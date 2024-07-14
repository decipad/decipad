import { vi } from 'vitest';

global.Element = typeof Element === 'undefined' ? function () {} : Element;

global.MutationObserver = vi.fn().mockImplementation((callback) => {
  return {
    observe: vi.fn(),
    disconnect: vi.fn(),
    takeRecords: vi.fn(),
  };
});

global.urlParsingNode = {
  pathname: '/',
};

if (typeof global.navigator === 'undefined') {
  global.navigator = {
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
  };
}

global.ResizeObserver = vi.fn().mockImplementation((callback) => {
  return {
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  };
});

if (typeof global.document === 'undefined') {
  global.document = {
    documentElement: {
      style: {
        webkitFontSmoothing: '',
      },
    },
    createTextNode: vi.fn().mockImplementation((text) => {
      return { nodeValue: text };
    }),
    createElement: vi.fn().mockImplementation((tagName) => {
      const element = {
        style: {},
        setAttribute: vi.fn(),
        appendChild: vi.fn(),
      };
      if (tagName === 'a') {
        element.pathname = '/';
        element.href = '';
      }
      return element;
    }),
    head: {
      appendChild: vi.fn(),
    },
    body: {
      appendChild: vi.fn(),
      style: {
        tabSize: '',
        MozTabSize: '',
      },
    },
    getElementsByTagName: vi.fn().mockImplementation(() => {
      return [
        {
          appendChild: vi.fn(),
        },
      ];
    }),
    getElementById: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
}

// Define a global window object if it doesn't exist
if (typeof global.window === 'undefined') {
  global.window = {
    html2pdf: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    navigator: { platform: 'MockPlatform' },
    location: {
      origin: 'http://localhost',
      host: 'localhost',
    },
    postMessage: vi.fn(),
    html2pdf: vi.fn().mockImplementation(() => {
      return new Promise((resolve) => {
        resolve();
      });
    }),
    getComputedStyle: vi.fn().mockImplementation(() => {
      return {
        overflow: 'auto',
        overflowX: 'auto',
        overflowY: 'auto',
      };
    }),
  };
} else {
  // Mock window.html2pdf if window is already defined
  global.window.html2pdf = vi.fn().mockImplementation(() => {
    return new Promise((resolve) => {
      resolve();
    });
  });
}

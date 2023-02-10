import { TextEncoder, TextDecoder } from 'util';
import { Buffer } from 'buffer';
import { JSDOM } from 'jsdom';
import { app } from '@decipad/config';
import { noop } from 'lodash';

const excludeWindowKeys = new Set(['setTimeout']);

let setupDone = false;

export const setupDOMExtensions = async () => {
  if (setupDone) {
    return;
  }
  const { window } = new JSDOM('', {
    url: app().urlBase,
    contentType: 'text/html',
    includeNodeLocations: true,
    storageQuota: 10000000,
  });

  global.window = window;
  // for (const [key, value] of Object.entries(window)) {
  //   if (!excludeWindowKeys.has(key)) {
  //     global[key] = value;
  //   }
  // }

  // Text{En,De}coder
  if (!global.TextEncoder) {
    global.TextEncoder = TextEncoder;
    // @ts-expect-error Node's version is a good enough polyfill
    global.TextDecoder = TextDecoder;
  }

  // Blob methods
  window.Blob = class Blob extends window.Blob {
    constructor(parts, ...args) {
      super(parts, ...args);
      this.text = () =>
        Buffer.concat(parts.map((part) => Buffer.from(part))).toString();
    }
  };
  window.File = class File extends window.File {
    constructor(parts, ...args) {
      super(parts, ...args);
      this.text = () =>
        Buffer.concat(parts.map((part) => Buffer.from(part))).toString();
    }
  };

  const { Storage, Element, MouseEvent, SVGSVGElement } = window;

  // storage event
  const originalSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function setItem(key, value) {
    originalSetItem.call(this, key, value);
    window.dispatchEvent(new StorageEvent('storage', { key }));
  };
  const originalRemoveItem = Storage.prototype.removeItem;
  Storage.prototype.removeItem = function removeItem(key) {
    originalRemoveItem.call(this, key);
    window.dispatchEvent(new StorageEvent('storage', { key }));
  };

  // element scroll methods
  Element.prototype.scrollIntoView = noop;
  Element.prototype.scrollTo = noop;

  // geometry
  await import('geometry-polyfill');

  // resizes
  window.ResizeObserver = class ResizeObserver {
    constructor(cb) {
      this.cb = cb;
    }
    observe() {
      this.cb([{ borderBoxSize: { inlineSize: 0, blockSize: 0 } }]);
    }
    unobserve() {
      // Do nothing.
    }
    disconnect() {
      // do nothing
    }
  };

  // events
  window.DragEvent = class DragEvent extends MouseEvent {
    constructor(...args) {
      super(...args);
      this.dataTransfer = { getData: () => '' };
    }
  };
  // Since PointerEvent extends MouseEvent and we don't care about testing
  // pressure and other hardware specific inputs, we can simply fake a MouseEvent
  // as a PointerEvent.
  window.PointerEvent = MouseEvent;

  // very basic viewBox polyfill
  class SVGRect {
    constructor(x, y, width, height) {
      this.x = x;
      this.y = y;
      this.width = width;
      this.height = height;
    }
  }
  Object.defineProperty(SVGSVGElement.prototype, 'viewBox', {
    configurable: true,
    enumerable: true,
    get() {
      const rect = new SVGRect(...this.getAttribute('viewBox').split(' '));
      return { baseVal: rect, animVal: rect };
    },
  });

  window.matchMedia = noop;

  Object.defineProperty(window.HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    enumerable: true,
    get() {
      return function () {
        return {
          fillText: noop,
          getImageData: function () {
            return {
              data: '',
            };
          },
        };
      };
    },
  });

  global.document = window.document;
  global.navigator = window.navigator;
  global.Element = window.Element;
  global.MutationObserver = window.MutationObserver;
  global.ResizeObserver = window.ResizeObserver;
  global.devicePixelRatio = window.devicePixelRatio;
  global.DOMException = window.DOMException;

  setupDone = true;
  console.log('SSR DOM Setup is done');
};

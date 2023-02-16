import { Buffer } from 'buffer';
import { JSDOM } from 'jsdom';
import { Context, Script } from 'vm';
import 'cross-fetch/polyfill';
import { noop } from '@decipad/utils';

export const createDOM = async ({
  location,
  document,
}: {
  location: string;
  document: string;
}): Promise<[JSDOM, Context]> => {
  const dom = new JSDOM(document, {
    url: location,
    contentType: 'text/html',
    includeNodeLocations: true,
    storageQuota: 10000000,
    runScripts: 'outside-only',
  });

  const { window } = dom;
  const { Blob: BlobBase } = window;
  // Blob methods
  window.Blob = class Blob extends BlobBase {
    constructor(parts: BlobPart[] | undefined, options?: BlobPropertyBag) {
      super(parts, options);
      this.text = () =>
        Promise.resolve(
          Buffer.concat(
            (parts ?? []).map((part) => Buffer.from(part as Uint8Array))
          ).toString()
        );
    }
  };
  const { File: FileBase } = window;
  window.File = class File extends FileBase {
    constructor(
      parts: BlobPart[],
      fileName: string,
      options?: FilePropertyBag
    ) {
      super(parts, fileName, options);
      this.text = () =>
        Promise.resolve(
          Buffer.concat(
            (parts ?? []).map((part) => Buffer.from(part as Uint8Array))
          ).toString()
        );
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

  // // geometry
  // await import('geometry-polyfill');

  // resizes
  interface ResizeObserverValue {
    borderBoxSize: { inlineSize: number; blockSize: number };
  }
  type ResizeObserverCallback = (res: ResizeObserverValue[]) => unknown;
  window.ResizeObserver = class ResizeObserver {
    public cb: ResizeObserverCallback;
    constructor(cb: ResizeObserverCallback) {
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
    public readonly dataTransfer: unknown;
    constructor(type: string, init?: MouseEventInit) {
      super(type, init);
      this.dataTransfer = { getData: () => '' };
    }
  };
  // Since PointerEvent extends MouseEvent and we don't care about testing
  // pressure and other hardware specific inputs, we can simply fake a MouseEvent
  // as a PointerEvent.
  window.PointerEvent = MouseEvent;

  // very basic viewBox polyfill
  class SVGRect {
    x: number;
    y: number;
    width: number;
    height: number;
    constructor(x: number, y: number, width: number, height: number) {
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
      const rect = new SVGRect(
        ...(this.getAttribute('viewBox').split(' ') as [
          number,
          number,
          number,
          number
        ])
      );
      return { baseVal: rect, animVal: rect };
    },
  });

  window.matchMedia = () => new MediaQueryList();

  Object.defineProperty(window.HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    enumerable: true,
    get() {
      return function getContext() {
        return {
          fillText: noop,
          getImageData() {
            return {
              data: '',
            };
          },
        };
      };
    },
  });

  // Text{En,De}coder
  if (!window.TextEncoder) {
    window.TextEncoder = TextEncoder;
    window.TextDecoder = TextDecoder;
  }

  const script = new Script(
    `
  globalThis.window = window;
  globalThis.document = window.document;
  globalThis.navigator = window.navigator;
  globalThis.Element = window.Element;
  globalThis.MutationObserver = window.MutationObserver;
  globalThis.ResizeObserver = window.ResizeObserver;
  globalThis.devicePixelRatio = window.devicePixelRatio;
  globalThis.DOMException = window.DOMException;
  globalThis.TextEncoder = TextEncoder;
  globalThis.TextDecoder = TextDecoder;
`,
    { displayErrors: true }
  );

  const context = dom.getInternalVMContext();
  script.runInContext(context);

  return [dom, context];
};

'use strict';

import EventEmitter from 'events';
import { Sync } from './sync';

export default function createWebsocketImpl(
  sync: Sync<AnySyncValue>
): typeof WebSocket {
  class WebsocketImpl extends EventEmitter implements WebSocket {
    static CLOSED = WebSocket.CLOSED;
    static CLOSING = WebSocket.CLOSING;
    static CONNECTING = WebSocket.CONNECTING;
    static OPEN = WebSocket.OPEN;

    CLOSED = WebSocket.CLOSED;
    CLOSING = WebSocket.CLOSING;
    CONNECTING = WebSocket.CONNECTING;
    OPEN = WebSocket.OPEN;

    oncloseCallback: (event: CloseEvent) => any | null;
    onerrorCallback: (event: Event) => any;
    onmessageCallback: (event: MessageEvent) => any | null;
    onopenCallback: (event: Event) => any | null;

    constructor(_url: string, _protocols: string | string[] | undefined) {
      super();
      sync.on('websocket', (ws: WebSocket) => {
        if (this.oncloseCallback) {
          ws.onclose = this.oncloseCallback;
        }
        if (this.onerrorCallback) {
          ws.onerror = this.onerrorCallback;
        }
        if (this.onmessageCallback) {
          ws.onmessage = this.onmessageCallback;
        }
        if (this.onopenCallback) {
          ws.onopen = this.onopenCallback;
        }
      });
    }

    close() {
      throw new Error('This websocket does not close');
    }

    send(data: string | ArrayBufferLike | ArrayBufferView | Blob) {
      if (sync.connection) {
        return sync.connection.send(data);
      }
      throw new Error('send: the websocket connection is not currently open');
    }

    set onclose(callback: (event: CloseEvent) => any | null) {
      this.oncloseCallback = (event: CloseEvent) => {
        this.emit('close');
        callback(event);
      };
      if (sync.connection) {
        sync.connection.onclose = this.oncloseCallback;
      }
    }

    get onclose() {
      return this.oncloseCallback;
    }

    set onerror(callback: (event: Event) => any | null) {
      this.onerrorCallback = callback;
      if (sync.connection) {
        sync.connection.onerror = callback;
      }
    }

    get onerror() {
      return this.onerrorCallback;
    }

    set onmessage(callback) {
      this.onmessageCallback = (event: MessageEvent) => {
        const message = JSON.parse(event.data);
        if (message.type) {
          callback(event);
        }
      };
      if (sync.connection) {
        sync.connection.onmessage = this.onmessageCallback;
      }
    }

    get onmessage() {
      return this.onmessageCallback;
    }

    set onopen(callback) {
      this.onopenCallback = callback;
      if (sync.connection) {
        sync.connection.onopen = this.onopenCallback;
      }
    }

    get onopen() {
      return this.onopenCallback;
    }

    // @ts-expect-error listener definition is complex
    addEventListener(event: string, listener) {
      return this.on(event, listener);
    }

    // @ts-expect-error listener definition is complex
    removeEventListener(event, listener) {
      return this.off(event, listener);
    }

    dispatchEvent(event: Event) {
      return this.emit(event.type, event);
    }

    get readyState() {
      if (sync.connection) {
        return sync.connection.readyState;
      } else {
        return WebsocketImpl.CLOSED;
      }
    }

    set readyState(_) {
      throw new Error('bad boy!');
    }

    get binaryType() {
      if (sync.connection) {
        return sync.connection.binaryType;
      }
      throw new Error('do not know');
    }

    set binaryType(_) {
      throw new Error('bad boy!');
    }

    get bufferedAmount() {
      if (sync.connection) {
        return sync.connection.bufferedAmount;
      }
      throw new Error('do not know');
    }

    set bufferedAmount(_) {
      throw new Error('bad boy!');
    }

    get extensions() {
      if (sync.connection) {
        return sync.connection.extensions;
      }
      throw new Error('do not know');
    }

    set extensions(_) {
      throw new Error('bad boy!');
    }

    get protocol() {
      if (sync.connection) {
        return sync.connection.protocol;
      }
      throw new Error('do not know');
    }

    set protocol(_) {
      throw new Error('bad boy!');
    }

    get url() {
      if (sync.connection) {
        return sync.connection.url;
      }
      throw new Error('do not know');
    }

    set url(_) {
      throw new Error('bad boy!');
    }
  }

  return WebsocketImpl;
}

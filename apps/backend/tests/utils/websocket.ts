import EventEmitter from 'events';

function createWebsocket(token: string): typeof WebSocket {
  class DeciWebsocket extends EventEmitter implements WebSocket {
    static CLOSED = WebSocket.CLOSED;
    static CLOSING = WebSocket.CLOSING;
    static CONNECTING = WebSocket.CONNECTING;
    static OPEN = WebSocket.OPEN;

    readonly CLOSED = WebSocket.CLOSED;
    readonly CLOSING = WebSocket.CLOSING;
    readonly CONNECTING = WebSocket.CONNECTING;
    readonly OPEN = WebSocket.OPEN;

    private client: WebSocket;

    constructor(url: string, protocols: (string[] | string | undefined) = []) {
      super();
      if (!Array.isArray(protocols)) {
        protocols = [protocols];
      }

      this.client = new WebSocket(url, token);
    }

    get readyState() {
      return this.client.readyState;
    }

    close(code: number | undefined, reason: string | undefined) {
      return this.client.close(code, reason);
    }

    send(data: string | ArrayBufferLike | ArrayBufferView | Blob) {
      return this.client.send(data);
    }

    set onclose(callback: (ev: CloseEvent) => any) {
      this.client.onclose = (event: CloseEvent) => {
        this.emit('close');
        callback(event);
      };
    }

    get onclose() {
      return this.client?.onclose?.bind(this);
    }

    set onerror(callback: (ev: Event) => any) {
      this.client.onerror = callback;
    }

    get onerror() {
      return this.client.onerror?.bind(this);
    }

    set onmessage(callback: (ev: MessageEvent<any>) => any) {
      this.client.onmessage = (ev: MessageEvent<any>) => {
        const message = JSON.parse(ev!.data);
        if (message.type === 'data') {
          // legacy message type.
          // discard
        }
        callback(ev);
      };
    }

    get onmessage() {
      return this.client.onmessage?.bind(this);
    }

    set onopen(callback: (ev: Event) => any) {
      this.client.onopen = callback;
    }

    get onopen() {
      return this.client.onopen?.bind(this);
    }

    addEventListener(event: string, listener: (ev: Event) => any) {
      return this.on(event, listener);
    }

    get binaryType(): BinaryType {
      return this.client.binaryType;
    }

    get bufferedAmount(): number {
      return this.client.bufferedAmount;
    }

    get extensions(): string {
      return this.client.extensions;
    }

    get protocol(): string {
      return this.client.protocol;
    }

    get url(): string {
      return this.client.url;
    }

    removeEventListener(event: string, listener: (ev: Event) => any) {
      return this.off(event, listener);
    }

    dispatchEvent(event: Event) {
      return this.emit(event.type, event);
    }
  }

  return DeciWebsocket;
}

export default createWebsocket;

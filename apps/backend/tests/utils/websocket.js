const Websocket = window.WebSocket;

function createWebsocket({ token }) {
  class DeciWebsocket {
    static CLOSED = Websocket.CLOSED;
    static CLOSING = Websocket.CLOSING;
    static CONNECTING = Websocket.CONNECTING;
    static OPEN = Websocket.OPEN;

    onclose = doNothing;
    onerror = doNothing;
    onmessage = doNothing;
    onopen = doNothing;

    constructor(url, protocols = []) {
      if (!Array.isArray(protocols)) {
        protocols = [protocols];
      }

      console.log('createWebsocket', token);
      this.client = new Websocket(url, token);
    }

    close(code, reason) {
      return this.client.close(code, reason);
    }

    send(data) {
      return this.client.send(data);
    }

    set onclose(callback) {
      if (this.client) {
        this.client.onclose = (event) => {
          callback(event);
        };
      }
    }

    set onerror(callback) {
      if (this.client) {
        this.client.onerror = (event) => {
          callback(event);
        };
      }
    }

    set onmessage(callback) {
      if (this.client) {
        this.client.onmessage = (event) => {
          callback(event);
        };
      }
    }

    set onopen(callback) {
      if (this.client) {
        this.client.onopen = (event) => {
          callback(event);
        };
      }
    }
  }

  return DeciWebsocket;
}

export default createWebsocket;

function doNothing() {
  // do nothing
}

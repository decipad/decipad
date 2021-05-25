const Websocket = window.WebSocket;

function createWebsocket({ token }) {
  class DeciWebsocket {
    static CLOSED = Websocket.CLOSED;
    static CLOSING = Websocket.CLOSING;
    static CONNECTING = Websocket.CONNECTING;
    static OPEN = Websocket.OPEN;

    constructor(url, protocols = []) {
      if (!Array.isArray(protocols)) {
        protocols = [protocols];
      }

      this.client = new Websocket(url, token);
    }

    close(code, reason) {
      console.trace('WS CLIENT FORCE CLOSE', code, reason);
      return this.client.close(code, reason);
    }

    send(data) {
      console.log('WS: CLIENT SEND', data);
      return this.client.send(JSON.stringify(['gql', data]));
    }

    set onclose(callback) {
      this.client.onclose = (event) => {
        console.log('CONNECTION CLOSED');
        callback(event);
      };
    }

    get onclose() {
      return this.client?.onclose;
    }

    set onerror(callback) {
      this.client.onerror = (event) => {
        callback(event);
      };
    }

    get onerror() {
      return this.client?.onerror;
    }

    set onmessage(callback) {
      this.client.onmessage = (event) => {
        const m = JSON.parse(event.data);
        if (m.o === 'g') {
          const data = m.d;
          console.log('WS FROM SERVER:', data);
          callback({ data });
        }
      };
    }

    get onmessage() {
      return this.client?.onmessage;
    }

    set onopen(callback) {
      this.client.onopen = (event) => {
        callback(event);
      };
    }

    get onopen() {
      return this.client?.onopen;
    }
  }

  return DeciWebsocket;
}

export default createWebsocket;

import { RPC } from '@mixer/postmessage-rpc';

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
export class SharedRPC extends RPC {
  post(data: object): void {
    try {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      // eslint-disable-next-line no-param-reassign
      data.counter = this.callCounter++;
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      this.options.target.postMessage(data);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Error posting message', err);
      throw err;
    }
  }
}

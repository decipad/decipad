import { Subject } from 'rxjs';
import {
  Decoder,
  readVarString,
  readBigUint64,
  readUint8Array,
} from 'lib0/decoding';

class MessagePrep {
  public readonly pendingMessages: Array<Uint8Array>;
  public readonly expectedMessageCount: number;

  constructor(expectedMessageCount: number) {
    this.pendingMessages = new Array(expectedMessageCount);
    this.expectedMessageCount = expectedMessageCount;
  }
}

export class Receiver {
  public readonly messages = new Subject<Uint8Array>();
  private pendingMessages = new Map<string, MessagePrep>();

  private maybeFinalizeMessage(messageId: string) {
    const messages = this.pendingMessages.get(messageId);
    if (!messages?.pendingMessages.length) {
      return;
    }

    if (
      messages.pendingMessages.filter((m) => m != null).length ===
      messages.expectedMessageCount
    ) {
      this.release(messageId);
    }
  }

  private release(messageId: string) {
    const messages = this.pendingMessages.get(messageId);
    if (!messages?.pendingMessages.length) {
      return;
    }
    for (const m of messages.pendingMessages) {
      this.messages.next(m);
    }
    this.pendingMessages.delete(messageId);
  }

  public receive(message: Uint8Array) {
    const decoder = new Decoder(message);
    const messageId = readVarString(decoder);
    const messageCount = readBigUint64(decoder);
    let prep = this.pendingMessages.get(messageId);
    if (!prep) {
      prep = new MessagePrep(messageCount);
      this.pendingMessages.set(messageId, prep);
    }
    const pos = readBigUint64(decoder);
    const len = readBigUint64(decoder);
    prep.pendingMessages[pos] = readUint8Array(decoder, len);

    this.maybeFinalizeMessage(messageId);
  }
}

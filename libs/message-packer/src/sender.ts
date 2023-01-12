import { nanoid } from 'nanoid';
import { Subject } from 'rxjs';
import {
  Encoder,
  writeVarString,
  writeBigUint64,
  writeUint8Array,
  toUint8Array,
} from 'lib0/encoding';

const slicer = (maxLength: number) => {
  const slice = (message: Uint8Array): Uint8Array[] => {
    if (message.byteLength > maxLength) {
      const first = message.slice(0, maxLength);
      const rest = slice(message.slice(maxLength));
      return [first, ...rest];
    }
    return [message];
  };
  return slice;
};

const encoder =
  (messageId: string) =>
  (message: Uint8Array, messageCount: number, pos: number): Uint8Array => {
    const enc = new Encoder();
    writeVarString(enc, messageId);
    writeBigUint64(enc, BigInt(messageCount));
    writeBigUint64(enc, BigInt(pos));
    writeBigUint64(enc, BigInt(message.length));
    writeUint8Array(enc, message);
    return toUint8Array(enc);
  };

export class Sender {
  public readonly messages = new Subject();
  private readonly slice: (message: Uint8Array) => Uint8Array[];

  constructor(maxMessageSize: number) {
    this.slice = slicer(maxMessageSize);
  }

  public send(message: Uint8Array) {
    const encode = encoder(nanoid());
    const slices = this.slice(message);
    for (const slice of slices.map((m, pos) => encode(m, slices.length, pos))) {
      this.messages.next(slice);
    }
  }
}

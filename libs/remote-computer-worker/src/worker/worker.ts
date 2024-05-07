/* eslint-disable no-restricted-globals */
import '../utils/workerPolyfills';
import { RPC } from '@mixer/postmessage-rpc';
import { nanoid } from 'nanoid';
// eslint-disable-next-line no-restricted-imports
import type { SerializedType } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { shouldCreateRemoteValueReference } from './shouldCreateRemoteValueReference';
import { serializeInlineValue } from './serializeInlineValue';
import { serializeRemoteValue } from './serializeRemoteValue';

export interface RemoteValueReference {
  type: 'remote-value-ref';
  id: string;
}

export interface InlineValueReference {
  type: 'inline-value-ref';
  serialized: SharedArrayBuffer;
}

export interface RemoteValue {
  type: SerializedType;
  value: Value.Value;
}

export type ValueReference = RemoteValueReference | InlineValueReference;

const rpc = new RPC({
  target: {
    postMessage: (data) => {
      self.postMessage(data);
    },
  },
  receiver: {
    readMessages: (cb) => {
      const listener = (ev: MessageEvent) => {
        cb(ev);
      };
      self.addEventListener('message', listener);
      return () => self.removeEventListener('message', listener);
    },
  },
  serviceId: 'remote-computer-worker',
});

const unknownRemoteValue: RemoteValue = {
  type: { kind: 'anything' },
  value: Value.UnknownValue,
};

const remoteValueStore: Map<string, RemoteValue> = new Map();

rpc.expose('getValue', async (id: string) => {
  const value = remoteValueStore.get(id) ?? unknownRemoteValue;
  return serializeRemoteValue(value.type, value.value);
});

rpc.expose('releaseValue', async (id: string) => {
  remoteValueStore.delete(id);
});

export const createValueReference = async (
  type: SerializedType,
  value: Value.Value
): Promise<ValueReference> => {
  if (shouldCreateRemoteValueReference(value)) {
    const id = nanoid();
    remoteValueStore.set(id, { type, value });
    return { type: 'remote-value-ref', id };
  }
  return {
    type: 'inline-value-ref',
    serialized: await serializeInlineValue(value),
  };
};

export const notify = <TNotification extends object>(
  notification: TNotification
) => {
  rpc.call('notify', notification);
};

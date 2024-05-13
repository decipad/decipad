/* eslint-disable no-restricted-globals */
import '../utils/workerPolyfills';
import { RPC } from '@mixer/postmessage-rpc';
import { nanoid } from 'nanoid';
// eslint-disable-next-line no-restricted-imports
import type { Result, SerializedType } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Unknown, Value, getResultGenerator } from '@decipad/language-types';
import type {
  TBaseNotificationParams,
  TSerializedNotificationParams,
} from '../types';
import { valueEncoder } from './valueEncoder';
import { encodeString } from './encodeString';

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
  value: Result.OneResult;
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
  value: Unknown,
};

const remoteValueStore: Map<string, RemoteValue> = new Map();

const initialBufferSize = 1024 * 10;
const pageSize = 1024;
const maxBufferSize = 1024 * 1024 * 10; // 10MB

const serializeColumn = async (
  type: Result.Result['type'],
  value: Result.Result['value'],
  start: number,
  end: number
): Promise<SharedArrayBuffer> => {
  if (type.kind !== 'column' && type.kind !== 'materialized-column') {
    throw new TypeError('Expected column-like value');
  }
  const colValue: Value.ColumnLikeValue = Value.LeanColumn.fromGeneratorAndType(
    getResultGenerator(value ?? Unknown),
    type
  );
  const col = new Value.WriteSerializedColumn(
    valueEncoder(type.cellType),
    colValue
  );
  const targetBuffer = new Value.GrowableDataView(
    new SharedArrayBuffer(initialBufferSize, {
      maxByteLength: maxBufferSize,
    }),
    { pageSize }
  );
  const finalSize = await col.serialize(targetBuffer, 0, start, end);
  return targetBuffer.seal(finalSize);
};

rpc.expose(
  'getValue',
  async ({
    valueId,
    start = 0,
    end = Infinity,
  }: {
    valueId: string;
    start: number;
    end: number;
  }) => {
    const value = remoteValueStore.get(valueId) ?? unknownRemoteValue;
    return serializeColumn(value.type, value.value, start, end);
  }
);

rpc.expose('releaseValue', ({ valueId }: { valueId: string }) => {
  remoteValueStore.delete(valueId);
});

const recursiveSerializeRemoteValue = async (
  buffer: DataView,
  offset: number,
  result: Result.Result
): Promise<number> => {
  let { type, value } = result;
  if (value == null) {
    value = Unknown;
    type = { kind: 'anything' };
  }
  switch (type.kind) {
    case 'anything':
    case 'pending':
    case 'nothing':
    case 'type-error':
    case 'boolean':
    case 'function':
    case 'number':
    case 'row':
    case 'tree':
    case 'range':
    case 'string':
    case 'date':
      return valueEncoder(type)(buffer, offset, value);
    // these following types are held in the remoteValueStore
    case 'table':
    case 'materialized-table':
    case 'materialized-column':
    case 'column': {
      const valueId = nanoid();
      remoteValueStore.set(valueId, { type, value });
      // just send the id of the value so that it can be streamed later
      return encodeString(buffer, offset, valueId);
    }
  }
};

const serializeRemoteValue = async (
  result: Result.Result
): Promise<SharedArrayBuffer> => {
  const targetBuffer = new Value.GrowableDataView(
    new SharedArrayBuffer(initialBufferSize, {
      maxByteLength: maxBufferSize,
    }),
    { pageSize }
  );
  const finalOffset = await recursiveSerializeRemoteValue(
    targetBuffer,
    0,
    result
  );

  return targetBuffer.seal(finalOffset);
};

const serializeNotification = async <TMeta extends object>(
  notification: TBaseNotificationParams<TMeta>
): Promise<TSerializedNotificationParams<TMeta>> => ({
  ...notification,
  result:
    notification.result == null
      ? notification.result
      : {
          type: notification.result.type,
          value: await serializeRemoteValue(notification.result),
        },
});

export const notify = <TMeta extends object>(
  notification: TBaseNotificationParams<TMeta>
) => {
  rpc.call('notify', serializeNotification(notification));
};

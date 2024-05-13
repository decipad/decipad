// eslint-disable-next-line no-restricted-imports
import type {
  SerializedType,
  Result,
  SerializedTypes,
} from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Value, getResultGenerator } from '@decipad/language-types';
import type { ClientWorkerContext } from './types';
import type { RecursiveDecoder } from './valueDecoder';
import type { ReadSerializedColumnDecoder } from 'libs/language-types/src/Value';

const recursiveDecoderToReadSerializedColumnDecoder =
  (
    decoder: RecursiveDecoder,
    type: SerializedType,
    decoders: Record<SerializedType['kind'], RecursiveDecoder>
  ): ReadSerializedColumnDecoder =>
  async (buffer) => {
    const decoderResult = await decoder(type, buffer, 0, decoders);
    return decoderResult;
  };

export const streamingValue = async (
  ctx: ClientWorkerContext,
  type:
    | SerializedTypes.Column
    | SerializedTypes.Table
    | SerializedTypes.MaterializedTable
    | SerializedTypes.MaterializedColumn,
  valueId: string,
  decoders: Record<SerializedType['kind'], RecursiveDecoder>
): Promise<Result.ResultColumn | Result.ResultTable> => {
  if (type.kind === 'column' || type.kind === 'materialized-column') {
    return async function* generateValues(start = 0, end = Infinity) {
      const value = await ctx.rpc.call('getValue', { valueId, start, end });
      if (!(value instanceof SharedArrayBuffer)) {
        throw new TypeError(
          'Expected SharedArrayBuffer as remote `getValue()` return type'
        );
      }

      const decode = decoders[type.kind];
      const column = new Value.ReadSerializedColumn(
        type,
        recursiveDecoderToReadSerializedColumnDecoder(decode, type, decoders),
        value,
        []
      );
      yield* getResultGenerator(await column.getData())(start, end);
    };
  }
};

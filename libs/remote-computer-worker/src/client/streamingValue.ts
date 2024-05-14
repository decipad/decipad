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
import { decodeString } from './decodeString';

const recursiveDecoderToReadSerializedColumnDecoder =
  (
    decoder: RecursiveDecoder,
    type: SerializedType,
    decoders: Record<SerializedType['kind'], RecursiveDecoder>
  ): ReadSerializedColumnDecoder =>
  async (buffer) =>
    decoder(type, buffer, 0, decoders);

export const streamingValue = async (
  ctx: ClientWorkerContext,
  type:
    | SerializedTypes.Column
    | SerializedTypes.Table
    | SerializedTypes.MaterializedTable
    | SerializedTypes.MaterializedColumn,
  valueId: string,
  decoders: Record<SerializedType['kind'], RecursiveDecoder>,
  buffer: DataView,
  _offset: number
): Promise<[Result.ResultColumn | Result.ResultTable, number]> => {
  if (type.kind === 'column' || type.kind === 'materialized-column') {
    // stream reading column
    return [
      async function* generateValues(start = 0, end = Infinity) {
        const value = await ctx.rpc.call('getValue', { valueId, start, end });
        if (!(value instanceof SharedArrayBuffer)) {
          throw new TypeError(
            'Expected SharedArrayBuffer as remote `getValue()` return type'
          );
        }

        const { cellType } = type;
        const decode = decoders[cellType.kind];
        const column = new Value.ReadSerializedColumn(
          cellType,
          recursiveDecoderToReadSerializedColumnDecoder(decode, type, decoders),
          value,
          []
        );
        yield* getResultGenerator(await column.getData())(start, end);
      },
      _offset,
    ];
  }

  // stream reading table
  let offset = _offset;
  const colCount = buffer.getUint32(offset);
  offset += 4;

  if (colCount !== type.columnTypes.length) {
    throw new TypeError(
      `Expected ${type.columnTypes.length} columns, got ${colCount}`
    );
  }

  const columns: (Result.ResultColumn | Result.ResultTable)[] = [];
  for (let colIndex = 0; colIndex < type.columnTypes.length; colIndex++) {
    let colValueId: string;
    [colValueId, offset] = decodeString(buffer, offset);
    const colType: SerializedType = {
      kind: 'column',
      cellType: type.columnTypes[colIndex],
      indexedBy: type.indexName,
    };
    let colValue: Result.ResultColumn | Result.ResultTable;
    // eslint-disable-next-line no-await-in-loop
    [colValue, offset] = await streamingValue(
      ctx,
      colType,
      colValueId,
      decoders,
      buffer,
      offset
    );

    columns.push(colValue);
  }

  return [columns as Result.ResultTable, offset];
};

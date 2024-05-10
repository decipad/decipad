// eslint-disable-next-line no-restricted-imports
import {
  Value,
  type Result,
  type SerializedTypes,
} from '@decipad/language-types';
import type { ClientWorkerContext } from './types';

export const streamingValue = async (
  ctx: ClientWorkerContext,
  type:
    | SerializedTypes.Column
    | SerializedTypes.Table
    | SerializedTypes.MaterializedTable
    | SerializedTypes.MaterializedColumn,
  valueId: string,
  decoders: Record<SerializedTypes['kind'], RecursiveDecoder>
): Promise<Result.ResultColumn | Result.ResultTable> => {
  if (type.kind === 'column' || type.kind === 'materialized-column') {
    const value = await ctx.rpc.call('getValue', { valueId });
    if (!(value instanceof SharedArrayBuffer)) {
      throw new TypeError(
        'Expected SharedArrayBuffer as remote `getValue()` return type'
      );
    }

    const decode = decoders[type.kind];
    const column = new Value.ReadSerializedColumn(type, decode, value, []); // super wrong
  }
};

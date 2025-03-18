import type { Result, SerializedType } from '@decipad/language-interfaces';
import type { RecursiveEncoder } from './types';
import { encodeTable } from './encodeTable';

export const encodeMetric = async (
  result: Result.Result,
  buffer: DataView,
  offset: number,
  encoders: Record<SerializedType['kind'], RecursiveEncoder>
): Promise<number> => {
  console.log('encodeMetric', result);
  const { type, value, meta } = result;
  if (type.kind !== 'metric') {
    // eslint-disable-next-line no-console
    console.warn('Unexpected type', type);
    throw new TypeError('Metric: Expected metric type');
  }
  return encodeTable(
    {
      type: {
        kind: 'table',
        columnNames: ['date', 'value'],
        columnTypes: [{ kind: 'date', date: type.granularity }, type.valueType],
        indexName: null,
        delegatesIndexTo: null,
      } satisfies SerializedType,
      value,
      meta,
    },
    buffer,
    offset,
    encoders
  );
};

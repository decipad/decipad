import { Result, SerializedTypes } from '@decipad/language-interfaces';
import type { RecursiveDecoder } from './types';

export const decodeMetric: RecursiveDecoder = async (
  type,
  buffer,
  _offset,
  decoders
) => {
  let offset = _offset;
  if (type.kind !== 'metric') {
    throw new TypeError('Metric: Expected metric type');
  }

  const types = [
    { kind: 'date', date: type.granularity } satisfies SerializedTypes.Date,
    type.valueType,
  ];
  const values: Result.OneResult[] = [];
  for (const subType of types) {
    const decoder = decoders[subType.kind];
    // eslint-disable-next-line no-await-in-loop
    const [value, newOffset] = await decoder(subType, buffer, offset, decoders);
    values.push(value);
    offset = newOffset;
  }
  return [values, offset];
};

// eslint-disable-next-line no-restricted-imports
import type { Result, SerializedType } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { getDefined } from '@decipad/utils';
import { encodeString } from './encodeString';
import type { RecursiveEncoder } from './valueEncoder';

export const encodeTable = async (
  type: SerializedType,
  buffer: DataView,
  value: Result.OneResult,
  _offset: number,
  encoders: Record<SerializedType['kind'], RecursiveEncoder>
): Promise<number> => {
  if (type.kind !== 'table' && type.kind !== 'materialized-table') {
    throw new TypeError('Table: Expected table type');
  }
  const table = Value.getTableValue(value);
  let offset = _offset;
  buffer.setUint8(offset, table.columns.length);
  for (const col of table.columnNames) {
    offset = encodeString(buffer, offset, col);
  }

  let colIndex = -1;
  for (const col of table.columns) {
    colIndex += 1;
    const colTypeIndex = type.columnNames.indexOf(table.columnNames[colIndex]);
    const colType = getDefined(
      type.columnTypes[colTypeIndex],
      `Could not find column named ${table.columnNames[colIndex]}`
    );
    // eslint-disable-next-line no-await-in-loop
    offset = await encoders.column(
      colType,
      buffer,
      // eslint-disable-next-line no-await-in-loop
      await col.getData(),
      offset,
      encoders
    );
  }

  return offset;
};

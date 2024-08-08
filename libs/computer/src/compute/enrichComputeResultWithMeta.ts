import { type Value as TValue } from '@decipad/language-interfaces';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';

export const enrichComputeResultWithMeta = <T extends TValue.Value>(
  value: T
): T => {
  if (Value.isTableValue(value)) {
    const table = Value.Table.fromNamedColumns(value.columns);
    const tableMeta = table.meta();
    if (tableMeta.labels) {
      return value;
    }
    const meta = () => table.columns[0]?.meta();
    table.meta = meta;
    for (const column of table.columns.slice(1)) {
      column.meta = meta;
    }
    return table as unknown as T;
  }
  return value;
};

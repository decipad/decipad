import { SerializedType } from '@decipad/computer';

export const defaultUngroupedColumn = (columnType: SerializedType): boolean => {
  switch (columnType.kind) {
    case 'string':
    case 'date':
      return false;
  }
  return true;
};

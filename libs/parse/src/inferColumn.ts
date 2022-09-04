import { SerializedType, SerializedTypes } from '@decipad/computer';
import { inferType } from '.';
import { highestDateGranularity } from './date';
import { SpreadsheetColumn } from './types';

export const inferColumn = (
  column: SpreadsheetColumn,
  userType?: SerializedType
): SerializedType => {
  let lastType = userType;

  const coalesce = (_newType: SerializedType) => {
    const newType =
      _newType.kind === 'type-error'
        ? ({ kind: 'string' } as SerializedTypes.String)
        : _newType;
    if (!lastType) {
      lastType = newType;
    } else if (newType.kind !== lastType.kind) {
      // inconsistent column type: default to string
      if (newType.kind !== 'nothing') {
        lastType = { kind: 'string' };
      }
    } else if (newType.kind === 'date') {
      const lastDateType = lastType as SerializedTypes.Date;
      if (newType.date !== lastDateType.date) {
        const newGranularity = highestDateGranularity(
          lastDateType.date,
          newType.date
        );
        if (newGranularity) {
          lastType = {
            kind: 'date',
            date: newGranularity,
          };
        }
      }
    }
  };

  for (const value of column) {
    switch (typeof value) {
      case 'boolean':
        coalesce({ kind: 'boolean' });
        break;
      case 'number':
        coalesce({ kind: 'number', unit: null });
        break;
      case 'string':
        coalesce(inferType(value).type);
        break;
      case 'undefined':
      case 'object': // null
        if (value == null) {
          coalesce({ kind: 'nothing' });
        }
        break;
      default:
        throw new Error(`Unexpected type of value: ${typeof value}`);
    }
  }

  return lastType ?? { kind: 'string' };
};

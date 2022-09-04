import { SerializedType, SerializedTypes } from '@decipad/computer';
import { highestDateGranularity } from './date';
import { inferDate } from './inferDate';
import { SpreadsheetColumn } from './types';

const stringTypeFromValue = (value: string): SerializedType => {
  const date = inferDate(value);
  if (!date) {
    return { kind: 'string' };
  }
  return date.type;
};

export const inferColumn = (
  column: SpreadsheetColumn,
  userType?: SerializedType
): SerializedType => {
  let lastType = userType;
  const coalesce = (newType: SerializedType) => {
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
        coalesce(stringTypeFromValue(value));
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

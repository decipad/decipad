import { Result, SerializedType, SerializedTypes } from '@decipad/computer';
import Fraction from '@decipad/fraction';
import { columnNameFromIndex } from './columnNameFromIndex';
import {
  parseDate,
  dateGranularityFromString,
  highestDateGranularity,
} from '../date';

type Value = string | boolean | number;

type Column = Value[];

export interface Sheet {
  values: Column[];
}

export function toTable(data: Sheet): Result.Result<'table'> {
  const columns = data.values;
  const columnNames = columns.map((_, i) => columnNameFromIndex(i));
  return {
    type: {
      kind: 'table',
      tableLength: tableLength(columns),
      columnTypes: columns.map(columnType),
      columnNames,
      indexName: columnNames[0],
    },
    value: toValue(columns),
  };
}

function tableLength(columns: Column[]): number {
  return Math.max(...columns.map((col) => col.length));
}

function toValue(columns: Column[]): Result.OneResult[][] {
  return columns.map((col) =>
    col.map((elem) => (typeof elem === 'number' ? new Fraction(elem) : elem))
  );
}

function columnType(column: Column): SerializedType {
  let lastType: SerializedType | undefined;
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
        coalesce({ kind: 'nothing' });
        break;
      default:
        throw new Error(`Unexpected type of value: ${typeof value}`);
    }
  }

  return lastType ?? { kind: 'string' };

  function coalesce(newType: SerializedType) {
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
  }
}

function stringTypeFromValue(value: string): SerializedType {
  const date = parseDate(value);
  if (!date) {
    return { kind: 'string' };
  }
  return {
    kind: 'date',
    date: dateGranularityFromString(value),
  };
}

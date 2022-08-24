import { Aggregator } from '../types';

export const max: Aggregator = ({ tableName, columnName, columnType }) => {
  switch (columnType) {
    case 'number':
      return `max(${tableName}.${columnName})`;
  }
  throw new Error(`Don't know how to find max input of type ${columnType}`);
};

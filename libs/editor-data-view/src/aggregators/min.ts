import { Aggregator } from '../types';

export const min: Aggregator = ({ tableName, columnName, columnType }) => {
  switch (columnType) {
    case 'number':
      return `min(${tableName}.${columnName})`;
  }
  throw new Error(`Don't know how to find min input of type ${columnType}`);
};

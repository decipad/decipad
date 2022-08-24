import { Aggregator } from '../types';

export const median: Aggregator = ({ tableName, columnName, columnType }) => {
  switch (columnType) {
    case 'number':
      return `median(${tableName}.${columnName})`;
  }
  throw new Error(`Don't know how to find median input of type ${columnType}`);
};

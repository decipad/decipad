import { Aggregator } from '../types';

export const average: Aggregator = ({ tableName, columnName, columnType }) => {
  switch (columnType) {
    case 'number':
      return `average(${tableName}.${columnName})`;
  }
  throw new Error(`Don't know how to average input of type ${columnType}`);
};

import { Aggregator } from '../types';

export const sum: Aggregator = ({ tableName, columnName, columnType }) => {
  switch (columnType) {
    case 'number':
      return `sum(${tableName}.${columnName})`;
  }
  throw new Error(`Don't know how to sum input of type ${columnType}`);
};

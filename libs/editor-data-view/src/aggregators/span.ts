import { Aggregator } from '../types';

export const span: Aggregator = ({ tableName, columnName, columnType }) => {
  switch (columnType) {
    case 'number':
      return `max(${tableName}.${columnName}) - min(${tableName}.${columnName})`;
  }
  throw new Error(
    `Don't know how to find span for input of type ${columnType}`
  );
};

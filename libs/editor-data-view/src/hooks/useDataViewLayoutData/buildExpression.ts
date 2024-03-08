import { DataViewFilter } from '@decipad/editor-types';
import { Column } from '../../types';

export const buildExpression = (
  tableName: string,
  columnName: string,
  filters: Array<DataViewFilter | undefined>,
  columns: Column[],
  rounding?: string
): string => {
  let expression = `${tableName}.${columnName}`;

  const columnFilters: string[] = [];
  for (let i = 0; i < filters.length; i++) {
    const filter = filters[i];
    const column = columns[i];

    if (!filter) {
      continue;
    }

    if (filter?.operation === 'in' && column.type.kind === 'string') {
      columnFilters.push(
        `(${filter.valueOrValues
          .map((value) => `${tableName}.${column.name} == "${value}"`)
          .join(' or ')})`
      );
    }
  }

  if (columnFilters.length > 0) {
    expression = `filter(${expression}, ${columnFilters.join(' and ')})`;
  }

  if (rounding) {
    return `round(${expression}, ${rounding})`;
  }

  return expression;
};

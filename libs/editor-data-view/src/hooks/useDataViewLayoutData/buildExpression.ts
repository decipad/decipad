import { DataViewFilter } from '@decipad/editor-types';
import { Column } from '../../types';

const operatorMap: Record<string, string> = {
  eq: '==',
  ne: '!=',
  lt: '<',
  gt: '>',
};
// might be able to just remove gt and lt and just use between with two text boxex, if either aren't supplied they don't take effect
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
    if (column.type.kind === 'string' && filter?.operation === 'in') {
      columnFilters.push(
        `(${filter.valueOrValues
          .map((value) => `${tableName}.${column.name} == "${value}"`)
          .join(' or ')})`
      );
    } else if (
      ['date', 'number', 'boolean'].includes(column.type.kind) &&
      ['eq', 'ne', 'lt', 'gt'].includes(filter?.operation) &&
      filter.valueOrValues != null
    ) {
      if (column.type.kind === 'number' || column.type.kind === 'boolean') {
        columnFilters.push(
          `${tableName}.${column.name} ${operatorMap[filter.operation]} ${
            filter.valueOrValues
          }`
        );
      }
      if (column.type.kind === 'date') {
        columnFilters.push(
          `${tableName}.${column.name} ${operatorMap[filter.operation]} date(${
            filter.valueOrValues
          })`
        );
      }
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

import { DataViewFilter } from '@decipad/editor-types';
import { Column } from '../../types';
import { SerializedType } from '@decipad/remote-computer';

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
    if (filter?.operation === 'in') {
      columnFilters.push(
        `(${filter.valueOrValues
          .map(
            (value) =>
              `${tableName}.${column.name} == ${formatValue(
                value,
                column.type
              )}`
          )
          .join(' or ')})`
      );
    } else if (
      ['eq', 'ne', 'lt', 'gt'].includes(filter?.operation) &&
      filter.valueOrValues != null
    ) {
      columnFilters.push(
        `${tableName}.${column.name} ${
          operatorMap[filter.operation]
        } ${formatValue(filter.valueOrValues, column.type)}`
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

const formatValue = (value: any, type: SerializedType) => {
  if (type.kind === 'string') {
    return `"${value}"`;
  }

  if (type.kind === 'date') {
    return `date(${value})`;
  }

  return value;
};

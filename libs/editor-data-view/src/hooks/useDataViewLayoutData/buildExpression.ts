export type ColumnQuery = {
  type: 'string';
  columnName: string;
  op: '==' | '!=';
  operand: string;
};

export const buildExpression = (
  tableName: string,
  columnName: string,
  queries: ColumnQuery[],
  rounding?: string
): string => {
  if (!queries.length && !rounding) return `${tableName}`;
  const query = `filter(${tableName}.${columnName}, ${queries
    .map((q) => ` ${tableName}.${q.columnName} ${q.op} "${q.operand}"`)
    .join(' and ')})`;

  if (rounding) {
    return `round(${query}, ${rounding})`;
  }
  return query;
};

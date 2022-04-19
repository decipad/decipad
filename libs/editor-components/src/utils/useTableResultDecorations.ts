import { Interpreter, IdentifiedResult, OneResult } from '@decipad/language';
import {
  ColumnDecorationFunctionName,
  columnDecorationFunctions,
} from './columnDecorationFunctions';

type AsyncResult = () => Promise<OneResult>;

interface ColumnDecoration {
  functions: Record<ColumnDecorationFunctionName, AsyncResult>;
}

export interface TableDecoration {
  columns: ColumnDecoration[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ColumnDecorationOption = {
  functions: ColumnDecorationFunctionName[];
};

export interface TableDecorationOptions {
  columns: ColumnDecorationOption[];
}

const tableResultValueToColumnDecorations = (
  result: Interpreter.ResultTable,
  options: ColumnDecorationOption[]
): ColumnDecoration[] => {
  return result.map((column, columnIndex) => {
    const columnOptions = options[columnIndex];
    const functions = Object.fromEntries(
      (columnOptions?.functions || []).map((functionName) => [
        functionName,
        columnDecorationFunctions[functionName](column),
      ])
    ) as Record<ColumnDecorationFunctionName, AsyncResult>;
    return {
      functions,
    };
  });
};

const tableResultValueToTableDecoration = (
  result: Interpreter.ResultTable,
  options: TableDecorationOptions
): TableDecoration => {
  return {
    columns: tableResultValueToColumnDecorations(result, options.columns),
  };
};

export const useTableResultDecorations = (
  result: IdentifiedResult | null,
  options: TableDecorationOptions
): TableDecoration | null => {
  if (!result || result.error) {
    return null;
  }

  const tableResult = result.results[result.results.length - 1];
  if (!tableResult || tableResult.type.kind !== 'table') {
    return null;
  }
  return tableResultValueToTableDecoration(
    tableResult.value as Interpreter.ResultTable,
    options
  );
};

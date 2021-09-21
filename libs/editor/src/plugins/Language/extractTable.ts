import { Node } from 'slate';
import {
  buildType,
  Column,
  Scalar,
  InjectableExternalData,
} from '@decipad/language';
import {
  AnyRow,
  DataTR,
  InteractiveTable,
  isColumnNamesTr,
  isDataTr,
  isTitleTr,
} from '../../utils/tableTypes';

function getVariableName(rows: AnyRow[]): string | null {
  const titleTr = rows.find(isTitleTr);
  const titleTh = titleTr?.children?.[0];

  if (titleTh) {
    return Node.string(titleTh) || null;
  }
  return null;
}

function extractColumnNames(rows: AnyRow[]): string[] | null {
  const columnNamesTr = rows.find(isColumnNamesTr);
  const columnNames = columnNamesTr?.children.map(
    (th) => Node.string(th) || null
  );

  if (columnNames?.every((name) => name != null)) {
    return columnNames as string[];
  }
  return null;
}

function getExternalData(dataRows: DataTR[], columnNames: string[]) {
  const columnValues = columnNames.map((_, columnIndex) => {
    const rowValues = dataRows.map((row) =>
      Scalar.fromValue(Node.string(row.children[columnIndex]))
    );
    return Column.fromValues(rowValues);
  });

  const externalData: InjectableExternalData = {
    type: buildType.table({
      length: dataRows.length,
      columnTypes: columnNames.map(() => buildType.string()),
      columnNames,
    }),
    value: Column.fromNamedValues(columnValues, columnNames),
  };

  return externalData;
}

interface ExtractedTable {
  variableName: string;
  externalData: InjectableExternalData;
}

const weakMapMemoize = (
  fn: (arg: InteractiveTable) => ExtractedTable | null
) => {
  const cache = new WeakMap<InteractiveTable, ExtractedTable | null>();

  return (arg: InteractiveTable) => {
    const cached = cache.get(arg) ?? fn(arg);
    cache.set(arg, cached);
    return cached;
  };
};

export const extractTable = weakMapMemoize(
  (block: InteractiveTable): ExtractedTable | null => {
    const variableName = getVariableName(block.children);
    const columnNames = extractColumnNames(block.children);
    const dataRows = block.children.filter(isDataTr);

    if (variableName && dataRows.length && columnNames) {
      return {
        variableName,
        externalData: getExternalData(dataRows, columnNames),
      };
    }
    return null;
  }
);

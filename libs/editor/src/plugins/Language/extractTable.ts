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
  const titleTh = titleTr?.children?.find((child) => child.attributes?.title);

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

export function extractTable(block: InteractiveTable): ExtractedTable | null {
  const variableName = getVariableName(block.children);
  const columnNames = extractColumnNames(block.children);
  const dataRows = block.children.filter(isDataTr);

  if (variableName && columnNames && dataRows.length) {
    return {
      variableName,
      externalData: getExternalData(dataRows, columnNames),
    };
  }
  return null;
}

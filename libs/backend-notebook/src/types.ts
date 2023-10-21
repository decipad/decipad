import type { Path } from 'slate';
import type { AnyElement, TableHeaderElement } from '@decipad/editor-types';

export interface AppendResult {
  createdElementId: string;
  createdElementType: string;
}

export interface PlotParams {
  plotType:
    | 'bar'
    | 'circle'
    | 'square'
    | 'tick'
    | 'line'
    | 'area'
    | 'point'
    | 'arc';
  xColumnName: string;
  yColumnName: string;
  sizeColumnName: string;
  colorColumnName: string;
  thetaColumnName: string;
  y2ColumnName: string;
}

export interface BackendNotebook {
  getElementById: (path: Path) => AnyElement | undefined;
  removeElement: (elementId: string) => void;
  appendElement: (el: AnyElement) => void; // internal

  // manipulate elements

  // text
  appendText: (markdownText: string) => AppendResult[];
  changeText: (elementId: string, newText: string) => void;

  // tables
  appendTable: (
    tableName: string,
    columnNames: string,
    rowCount: number
  ) => AppendResult;
  insertTableColumn: (
    tableId: string,
    columnName: string
  ) => TableHeaderElement;
  removeTableColumn: (
    tableId: string,
    columnName: string
  ) => TableHeaderElement;
  insertTableRow: (tableId: string, row: string[]) => void;
  removeTableRow: (tableId: string, rowIndex: number) => void;
  updateTableCell: (
    tableId: string,
    columnName: string,
    rowIndex: number,
    newCellContent: string
  ) => void;
  setTableColumnFormula: (
    tableId: string,
    columnName: string,
    formula: string
  ) => void;
  unsetTableColumnFormula: (tableId: string, columnName: string) => void;

  // data views
  appendDataView: (
    sourceTableName: string,
    columnNames: string[]
  ) => AppendResult;
  addColumnToDataView: (dataviewId: string, columnName: string) => void;
  removeColumnFromDataView: (dataviewId: string, columnName: string) => void;
  setDataViewColumns: (dataviewId: string, columnNames: string[]) => void;

  // plots
  appendPlot: (
    sourceTableName: string,
    plotParams: Partial<PlotParams>
  ) => AppendResult;
  setPlotParams: (plotId: string, newPlotParams: Partial<PlotParams>) => void;
}

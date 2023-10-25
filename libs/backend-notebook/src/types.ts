import type { AnyElement, TableHeaderElement } from '@decipad/editor-types';

interface CreateNotebookResult {
  createdNotebookId: string;
  createdNotebookURL: string;
}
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
  createNotebook: (params: { title: string }) => CreateNotebookResult;
  getElementById: (params: { elementId: string }) => AnyElement;
  removeElement: (params: { elementId: string }) => void;
  appendElement: (params: { element: AnyElement }) => void; // internal

  // manipulate elements

  // text
  appendText: (params: { markdownText: string }) => AppendResult[];
  changeText: (params: { elementId: string; newText: string }) => void;

  // tables
  appendEmptyTable: (params: {
    tableName: string;
    columnNames: string[];
    rowCount: number;
  }) => AppendResult;
  appendFilledTable: (params: {
    tableName: string;
    columnNames: string[];
    rowsData: string[][];
  }) => AppendResult;
  insertTableColumn: (params: {
    tableId: string;
    columnName: string;
  }) => TableHeaderElement;
  removeTableColumn: (params: { tableId: string; columnName: string }) => void;
  insertTableRow: (params: { tableId: string; row: string[] }) => void;
  removeTableRow: (params: { tableId: string; rowIndex: number }) => void;
  updateTableCell: (params: {
    tableId: string;
    columnName: string;
    rowIndex: number;
    newCellContent: string;
  }) => void;
  setTableColumnFormula: (params: {
    tableId: string;
    columnName: string;
    formula: string;
  }) => void;
  unsetTableColumnFormula: (params: {
    tableId: string;
    columnName: string;
  }) => void;

  // data views
  appendDataView: (params: {
    sourceTableName: string;
    columnNames: string[];
  }) => AppendResult;
  addColumnToDataView: (params: {
    dataviewId: string;
    columnName: string;
  }) => void;
  removeColumnFromDataView: (params: {
    dataviewId: string;
    columnName: string;
  }) => void;
  setDataViewColumns: (params: {
    dataviewId: string;
    columnNames: string[];
  }) => void;

  // plots
  appendPlot: (params: {
    sourceTableName: string;
    plotParams: Partial<PlotParams>;
  }) => AppendResult;
  setPlotParams: (params: {
    plotId: string;
    newPlotParams: Partial<PlotParams>;
  }) => void;
}

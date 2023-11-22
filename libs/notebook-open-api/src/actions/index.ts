import { getElementById } from './getElementById';
import { removeElement } from './removeElement';
import { appendElement } from './appendElement';
import { appendText } from './appendText';
import { changeText } from './changeText';
import { appendEmptyTable } from './appendEmptyTable';
import { appendFilledTable } from './appendFilledTable';
import { insertEmptyTableColumn } from './insertEmptyTableColumn';
import { insertFilledTableColumn } from './insertFilledTableColumn';
import { insertFormulaTableColumn } from './insertFormulaTableColumn';
import { removeTableColumn } from './removeTableColumn';
import { insertTableRow } from './insertTableRow';
import { removeTableRow } from './removeTableRow';
import { updateTableCell } from './updateTableCell';
import { turnCodeLineToInputWidget } from './turnCodeLineToInputWidget';
import type { Actions } from './types';
import { appendDataView } from './appendDataView';
import { appendCodeLine } from './appendCodeLine';
import { updateCodeLine } from './updateCodeLine';
import { appendSliderVariable } from './appendSliderVariable';
import { fillTable } from './fillTable';
import { fillColumn } from './fillColumn';
import { fillRow } from './fillRow';
import { appendPlot } from './appendPlot';
import { setPlotParams } from './setPlotParams';
import { appendChoice } from './appendChoice';
import { describeAllNotebookElements } from './describeAllNotebookElements';

export const actions: Partial<Actions> = {
  describeAllNotebookElements,
  getElementById,
  removeElement,
  appendElement,
  appendText,
  changeText,
  appendCodeLine,
  updateCodeLine,
  turnCodeLineToInputWidget,
  appendEmptyTable,
  appendFilledTable,
  fillTable,
  fillColumn,
  fillRow,
  insertEmptyTableColumn,
  insertFilledTableColumn,
  insertFormulaTableColumn,
  removeTableColumn,
  insertTableRow,
  removeTableRow,
  updateTableCell,
  appendDataView,
  appendSliderVariable,
  appendPlot,
  setPlotParams,
  appendChoice,
};

export * from './types';

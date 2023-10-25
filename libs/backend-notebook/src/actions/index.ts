import { getElementById } from './getElementById';
import { removeElement } from './removeElement';
import { appendElement } from './appendElement';
import { appendText } from './appendText';
import { changeText } from './changeText';
import { appendEmptyTable } from './appendEmptyTable';
import { appendFilledTable } from './appendFilledTable';
import { insertTableColumn } from './insertTableColumn';
import { removeTableColumn } from './removeTableColumn';
import { insertTableRow } from './insertTableRow';
import { removeTableRow } from './removeTableRow';
import { updateTableCell } from './updateTableCell';
import { createNotebook } from './createNotebook';
import type { Actions } from './types';

export const actions: Partial<Actions> = {
  createNotebook,
  getElementById,
  removeElement,
  appendElement,
  appendText,
  changeText,
  appendEmptyTable,
  appendFilledTable,
  insertTableColumn,
  removeTableColumn,
  insertTableRow,
  removeTableRow,
  updateTableCell,
};

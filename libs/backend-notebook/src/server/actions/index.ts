import type { RootEditor } from '@decipad/editor-types';
import type { PromiseOrType } from '@decipad/utils';
import type { BackendNotebook } from '../../types';
import { getElementById } from './getElementById';
import { removeElement } from './removeElement';
import { appendElement } from './appendElement';
import { appendText } from './appendText';
import { changeText } from './changeText';
import { appendTable } from './appendTable';
import { insertTableColumn } from './insertTableColumn';
import { removeTableColumn } from './removeTableColumn';
import { insertTableRow } from './insertTableRow';
import { removeTableRow } from './removeTableRow';
import { updateTableCell } from './updateTableCell';
import { setTableColumnFormula } from './setTableColumnFormula';
import { unsetTableColumnFormula } from './unsetTableColumnFormula';

export type ActionHandler<
  TParams extends Record<string, unknown> = Record<string, unknown>,
  TRet = unknown
> = (editor: RootEditor, params: TParams) => PromiseOrType<TRet>;

export type ActionParams<
  TActionName extends keyof BackendNotebook,
  TAction extends BackendNotebook[TActionName] = BackendNotebook[TActionName]
> = Parameters<TAction>[0];

export type ActionResult<
  TActionName extends keyof BackendNotebook,
  TAction extends BackendNotebook[TActionName] = BackendNotebook[TActionName]
> = ReturnType<TAction>;

export type ActionName = keyof BackendNotebook;

type Actions = {
  [k in ActionName]: ActionHandler<ActionParams<k>, ActionResult<k>>;
};

export const actions: Partial<Actions> = {
  getElementById,
  removeElement,
  appendElement,
  appendText,
  changeText,
  appendTable,
  insertTableColumn,
  removeTableColumn,
  insertTableRow,
  removeTableRow,
  updateTableCell,
  setTableColumnFormula,
  unsetTableColumnFormula,
};

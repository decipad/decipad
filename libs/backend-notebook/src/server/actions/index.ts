import { RootEditor } from '@decipad/editor-types';
import { PromiseOrType } from '@decipad/utils';
import { BackendNotebook } from '../../types';
import { getElementById } from './getElementById';
import { removeElement } from './removeElement';

export type ActionHandler = (
  editor: RootEditor,
  params: Record<string, unknown>
) => PromiseOrType<unknown>;

export type ActionName = keyof BackendNotebook;

export const actions: Partial<Record<ActionName, ActionHandler>> = {
  getElementById,
  removeElement,
};

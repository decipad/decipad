import {
  ELEMENT_POWER_TABLE,
  ELEMENT_TABLE_CAPTION,
  ELEMENT_TR,
  PowerTableElement,
} from '@decipad/editor-types';
import { requirePathBelowBlock } from '@decipad/editor-utils';
import { TEditor } from '@udecode/plate';
import { clone } from 'lodash';
import { nanoid } from 'nanoid';
import { Path, Transforms } from 'slate';

const initialPowerTableElement = {
  type: ELEMENT_POWER_TABLE,
  children: [
    {
      type: ELEMENT_TABLE_CAPTION,
      children: [{ text: '' }],
    },
    {
      type: ELEMENT_TR,
      children: [],
    },
  ],
} as const;

export const insertPowerTableBelow = (editor: TEditor, path: Path): void => {
  const table = clone(initialPowerTableElement) as unknown as PowerTableElement;
  table.id = nanoid();
  Transforms.insertNodes(editor, table, {
    at: requirePathBelowBlock(editor, path),
  });
};

import Fraction from '@decipad/fraction';
import { insertNodes, TDescendant, TEditor } from '@udecode/plate';
import { Path } from 'slate';
import { ELEMENT_INPUT, ELEMENT_INPUT_SLIDER } from '../elements';
import { requirePathBelowBlock } from './path';

const inputElement = {
  type: ELEMENT_INPUT,
  value: new Fraction(0),
  children: [],
} as const;

export const insertInputBelow = (editor: TEditor, path: Path): void => {
  insertNodes<TDescendant>(editor, inputElement, {
    at: requirePathBelowBlock(editor, path),
  });
};

const inputSliderElement = {
  type: ELEMENT_INPUT_SLIDER,
  max: '10',
  min: '0',
  value: '0',
  children: [],
} as const;

export const insertInputSliderBelow = (editor: TEditor, path: Path): void => {
  insertNodes<TDescendant>(editor, inputSliderElement, {
    at: requirePathBelowBlock(editor, path),
  });
};

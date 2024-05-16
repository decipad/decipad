import { normalizeEditor } from '@udecode/plate-common';
import {
  createMyPlateEditor,
  ELEMENT_CAPTION,
  ELEMENT_EXPRESSION,
  ELEMENT_SLIDER,
  ELEMENT_VARIABLE_DEF,
  VariableDefinitionElement,
} from '@decipad/editor-types';
import { createUpdateSuggestionPlugin } from './createUpdateSuggestionsPlugin';
import { block } from 'libs/language/src/utils';

const expVarDef = (
  id = '',
  name = '',
  value = ''
): VariableDefinitionElement => ({
  id,
  type: ELEMENT_VARIABLE_DEF,
  variant: 'expression',
  children: [
    {
      id,
      type: ELEMENT_CAPTION,
      children: [{ text: name }],
    },
    {
      id,
      type: ELEMENT_EXPRESSION,
      children: [{ text: value }],
    },
  ],
});

let myArray: any[];

let editor: ReturnType<typeof createMyPlateEditor>;
beforeEach(() => {
  myArray = [];
  editor = createMyPlateEditor({
    plugins: [
      createUpdateSuggestionPlugin((suggestion) => {
        myArray.push(suggestion);
      })(),
    ],
  });
});

it('does not normalize switched min and max', () => {
  editor.children = [expVarDef('block-id', 'myVar', '10')];

  normalizeEditor(editor, { force: true });
  expect(myArray).toMatchObject([
    {
      blockId: 'block-id',
      value: '10',
    },
  ]);
});

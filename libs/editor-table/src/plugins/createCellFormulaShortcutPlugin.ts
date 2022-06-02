import {
  BlockElement,
  ELEMENT_TD,
  MyEditor,
  MyElement,
} from '@decipad/editor-types';
import { createOnKeyDownPluginFactory } from '@decipad/editor-plugins';
import { getBlockAbove } from '@udecode/plate';
import { last } from '@decipad/utils';

const TRIGGER_KEY = '=';
const createFormulaInputAttemptEvent = (rowNumber: number) =>
  new CustomEvent('table:formulaInputAttempt', {
    bubbles: true,
    detail: { rowNumber },
  });

export type FormulaInputAttemptEvent = ReturnType<
  typeof createFormulaInputAttemptEvent
>;

export const createCellFormulaShortcutPlugin = createOnKeyDownPluginFactory({
  name: 'ARROW_CELL_FORMULA_SHORTCUT_PLUGIN',
  plugin: (editor: MyEditor) => (event) => {
    const entry = getBlockAbove<BlockElement>(editor);

    if (!entry) return false;

    const [node, path] = entry;
    const element: MyElement = node;
    const rowNumber = last(path);

    if (rowNumber == null) return false;
    if (event.key !== TRIGGER_KEY) return false;
    if (element.type !== ELEMENT_TD) return false;

    const domElement = element.children[0];
    const content = domElement.text.trim();
    if (content) return false;

    // This is very questionable way, as the whole plugin =)
    const domNode = document.getSelection()?.anchorNode?.parentElement;

    if (!domNode) return;

    domNode.dispatchEvent(createFormulaInputAttemptEvent(rowNumber));

    return false;
  },
});

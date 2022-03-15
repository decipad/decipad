import { isElement, Element, CodeLineElement } from '@decipad/editor-types';
import { utils } from '@decipad/editor-config';
import { getAbove } from '@udecode/plate';
import { Editor } from 'slate';

export function getCursorPos(editor: Editor): string | null {
  const cursor = utils.getCollapsedSelection(editor);

  if (cursor) {
    const codeLine = getAbove<Element | Editor>(editor, {
      at: cursor,
      match: (element) => 'type' in element && element.type === 'code_line',
    })?.[0] as CodeLineElement;

    if (isElement(codeLine)) {
      return codeLine.id;
    }
  }

  return null;
}

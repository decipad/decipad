import { CodeLineElement, MyElement } from '@decipad/editor-types';
import { getAboveNode, isElement, TEditor, Value } from '@udecode/plate';
import { getCollapsedSelection } from '@decipad/editor-utils';

export function getCursorPos(editor: TEditor<Value>): string | null {
  const cursor = getCollapsedSelection(editor);

  if (cursor) {
    const codeLine = getAboveNode<MyElement | TEditor<Value>>(editor, {
      at: cursor,
      match: (element) => 'type' in element && element.type === 'code_line',
    })?.[0] as CodeLineElement;

    if (isElement(codeLine)) {
      return codeLine.id;
    }
  }

  return null;
}

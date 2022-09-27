import { CodeLineElement, MyEditor } from '@decipad/editor-types';
import { getAboveNode, isElement } from '@udecode/plate';
import { getCollapsedSelection } from '@decipad/editor-utils';

export function getCursorPos(editor: MyEditor): string | undefined {
  try {
    const cursor = getCollapsedSelection(editor);

    if (cursor) {
      const codeLine = getAboveNode<CodeLineElement>(editor, {
        at: cursor,
        match: (element) => 'type' in element && element.type === 'code_line',
      })?.[0];

      if (isElement(codeLine)) {
        return codeLine.id;
      }
    }

    return undefined;
  } catch {
    // Not critical code
    return undefined;
  }
}

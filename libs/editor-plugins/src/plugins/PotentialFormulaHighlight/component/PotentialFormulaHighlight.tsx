import {
  CodeLineElement,
  ELEMENT_INLINE_NUMBER,
  ELEMENT_CODE_LINE,
  ELEMENT_PARAGRAPH,
  PlateComponent,
  RichText,
  useTEditorRef,
  InlineNumberElement,
  MyEditor,
} from '@decipad/editor-types';
import { getAboveNodeSafe, isElementOfType } from '@decipad/editor-utils';
import { PotentialFormulaHighlight as UIPotentialFormulaHighlight } from '@decipad/ui';
import { noop } from '@decipad/utils';
import {
  findNodePath,
  getEndPoint,
  getNodeString,
  insertNodes,
  isCollapsed,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { useCallback, useEffect } from 'react';
import { BaseRange, Editor, Path, Point } from 'slate';
import { useSelected } from 'slate-react';
import type { PotentialFormulaDecoration } from '../decorate/interface';

export const PotentialFormulaHighlight: PlateComponent<{
  leaf: PotentialFormulaDecoration & RichText;
}> = ({ attributes, children, text, leaf }) => {
  const selected = useSelected();
  const editor = useTEditorRef();

  const onCommit = useCallback(() => {
    const path = text && findNodePath(editor, text);

    if (!path || !leaf?.location) {
      return;
    }

    commitPotentialFormula(editor, path, leaf);
  }, [editor, text, leaf]);

  useEffect(() => {
    if (!selected) {
      return noop;
    }

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Tab' && isCollapsed(editor.selection)) {
        ev.preventDefault();
        ev.stopPropagation();
        onCommit();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [editor, selected, onCommit]);

  return (
    <UIPotentialFormulaHighlight attributes={attributes} onCommit={onCommit}>
      {children}
    </UIPotentialFormulaHighlight>
  );
};

export const commitPotentialFormula = (
  editor: MyEditor,
  path: Path,
  leaf: RichText & PotentialFormulaDecoration,
  id = nanoid()
) => {
  const codeLineBelow: CodeLineElement = {
    type: ELEMENT_CODE_LINE,
    id,
    children: [{ text: getNodeString(leaf as RichText) }],
  };

  const inlineNumberInstead: InlineNumberElement = {
    type: ELEMENT_INLINE_NUMBER,
    id: nanoid(),
    blockId: id,
    children: [{ text: '' }],
  };

  const insertionPath = getAboveNodeSafe(editor as MyEditor, {
    at: path,
    match: (x) => isElementOfType(x, ELEMENT_PARAGRAPH),
  });

  if (!insertionPath) return;

  const expressionRange: BaseRange = {
    anchor: { path, offset: leaf.location.anchor },
    focus: { path, offset: leaf.location.focus },
  };

  insertNodes(editor, inlineNumberInstead, {
    voids: true,
    at: expressionRange,
  });

  const currentBlockEnd: Point = getEndPoint(editor, [path[0]]);

  insertNodes(editor, codeLineBelow, { at: currentBlockEnd });
};

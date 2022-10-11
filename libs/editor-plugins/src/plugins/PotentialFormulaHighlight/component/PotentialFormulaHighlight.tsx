import {
  CodeLineElement,
  ELEMENT_CODE_LINE,
  ELEMENT_PARAGRAPH,
  PlateComponent,
  RichText,
  useTEditorRef,
  InlineNumberElement,
  MyEditor,
} from '@decipad/editor-types';
import { isElementOfType } from '@decipad/editor-utils';
import { PotentialFormulaHighlight as UIPotentialFormulaHighlight } from '@decipad/ui';
import { noop } from '@decipad/utils';
import {
  findNodePath,
  getNodeString,
  insertFragment,
  insertNodes,
  isCollapsed,
  setNodes,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { useCallback, useEffect } from 'react';
import { Editor, Path } from 'slate';
import { useSelected } from 'slate-react';
import type { PotentialFormulaDecoration } from '../decorate/interface';
import { ELEMENT_INLINE_NUMBER } from '../../../../../editor-types/src';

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

  const insertionPath = Editor.above(editor as any, {
    at: path,
    match: (x) => isElementOfType(x, ELEMENT_PARAGRAPH),
  });

  if (!insertionPath) return;

  insertNodes(editor, [inlineNumberInstead], {
    voids: true,
    at: {
      anchor: { path, offset: leaf.location.anchor },
      focus: { path, offset: leaf.location.focus },
      offset: leaf.location.anchor,
    },
  });

  insertNodes(editor, [codeLineBelow], {
    at: Editor.end(editor as any, insertionPath[1]),
  });

  // Transforms.insertNodes(editor, [codeLineBelow], {
  //   at: Editor.end(editor, insertionPath[1]),
  // });
};

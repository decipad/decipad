import { getExprRef } from '@decipad/computer';
import {
  CodeLineElement,
  LeafAttributes,
  MARK_MAGICNUMBER,
  PlateComponent,
  RichText,
  useTEditorRef,
} from '@decipad/editor-types';
import { isElementOfType } from '@decipad/editor-utils';
import { useDelayedTrue } from '@decipad/react-utils';
import { cssVar, Tooltip } from '@decipad/ui';
import { noop } from '@decipad/utils';
import { CSSObject, css } from '@emotion/react';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_PARAGRAPH,
  findNodePath,
  getNodeString,
  isElement,
  TEditor,
  TElement,
  TReactEditor,
  TText,
  Value,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { useCallback, useEffect } from 'react';
import { BaseEditor, Editor, Path, Transforms } from 'slate';
import { useSelected } from 'slate-react';
import { p8Regular } from '@decipad/ui';
import type { PotentialFormulaDecoration } from './createPotentialFormulaHighlightPlugin';

export const highlightStyles: CSSObject = {
  textDecoration: 'underline',
  textDecorationStyle: 'dashed',
  textDecorationColor: '#777E89',
  textDecorationThickness: 1,
  color: cssVar('strongTextColor'),
};
const goToDefStyles = css(p8Regular);

export const PotentialFormulaHighlight: PlateComponent<{
  leaf: PotentialFormulaDecoration;
}> = ({ attributes, children, text, leaf }) => {
  const potentialFormulaVisible = useDelayedTrue(true);

  const amHere = useSelected();
  const editor = useTEditorRef();

  const onSubmit = useCallback(() => {
    const path = text && findNodePath(editor, text);

    if (!path || !text || !leaf) return;

    submitPotentialFormula(editor as BaseEditor, path, leaf);
  }, [editor, text, leaf]);

  useEffect(() => {
    if (!amHere) return noop;

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Tab') {
        onSubmit();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [amHere, onSubmit]);

  return (
    <span {...attributes} css={potentialFormulaVisible && highlightStyles}>
      <Tooltip trigger={<span>{children}</span>}>
        This looks like a formula!
        <button css={goToDefStyles} onClick={onSubmit}>
          Make it a formula &rarr;
        </button>
      </Tooltip>
    </span>
  );
};

export const submitPotentialFormula = (
  editor: BaseEditor,
  path: Path,
  leaf: RichText & PotentialFormulaDecoration,
  id = nanoid()
) => {
  const newNode: CodeLineElement = {
    type: ELEMENT_CODE_LINE,
    id,
    children: [{ text: getNodeString(leaf) }],
  };
  const magNum = {
    [MARK_MAGICNUMBER]: true,
    text: getExprRef(id),
  };

  const insertionPath = Editor.above(editor, {
    at: path,
    match: (x) => isElementOfType(x, ELEMENT_PARAGRAPH),
  });

  if (!insertionPath) return;

  Transforms.insertNodes(editor, [magNum], {
    at: {
      anchor: { path, offset: leaf.offset },
      focus: { path, offset: leaf.offset + leaf.length },
    },
  });
  Transforms.insertNodes(editor, [newNode], {
    at: Editor.after(editor, insertionPath[1]),
  });
};

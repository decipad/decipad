import {
  useEditorChange,
  useNodePath,
  useNodeText,
} from '@decipad/editor-hooks';
import type {
  MyEditor,
  AnyElement,
  ParagraphElement,
  PlateComponent,
} from '@decipad/editor-types';
import { ELEMENT_PARAGRAPH, useMyEditorRef } from '@decipad/editor-types';
import { getRangeSafe } from '@decipad/editor-utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { ParagraphPlaceholder, Paragraph as UIParagraph } from '@decipad/ui';
import {
  findNodePath,
  getNodeString,
  insertNodes,
  insertText,
  isElementEmpty,
  isSelectionExpanded,
} from '@udecode/plate-common';
import { nanoid } from 'nanoid';
import { useEffect, useState } from 'react';
import { Range } from 'slate';
import { ReactEditor, useSelected } from 'slate-react';
import { ParagraphAIPanel } from '../AIPanel';
import { DraggableBlock } from '../block-management';
import { useNotebookWithIdState } from '@decipad/notebook-state';

const isSelected = (editor: MyEditor, element: AnyElement) => {
  if (!editor.selection) {
    return false;
  }
  const path = ReactEditor.findPath(editor as ReactEditor, element);
  if (!path) {
    return false;
  }
  const range = getRangeSafe(editor, path);
  return !!(range && Range.intersection(range, editor.selection));
};

export const Paragraph: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  if (!element) {
    throw new Error('Paragraph is not a leaf');
  }
  const paragraph = useNodeText(element);

  const readOnly = useIsEditorReadOnly();

  const isSelected = useSelected();

  // Performance improvement as opposed to use something like `useTEditorState()`.
  // We couldn't use `useMyEditorRef()` because we need the paragraph to re-render
  // when the amount of editor children change.
  const showPlaceHolder = useEditorChange(
    (editor) =>
      (editor.children.length === 1 && isElementEmpty(editor, element)) ||
      (isElementEmpty(editor, element) &&
        isSelected &&
        !isSelectionExpanded(editor)),
    {
      debounceTimeMs: 0,
    },
  );

  // This is just really bad ant not scalable at all.
  // After we demo the AI. This has to go.
  // Along with half the app.
  const setContextItem = useNotebookWithIdState((s) => s.setContextItem);
  useEffect(() => {
    if (!isSelected) {
      return;
    }

    setContextItem('selected-block-id', element.id);
    setContextItem('selected-block', getNodeString(element));
  }, [isSelected]);

  const placeholder =
    readOnly || !showPlaceHolder ? undefined : <ParagraphPlaceholder />;

  const editor = useMyEditorRef();
  const path = useNodePath(element);

  // TODO: We can re-enable AI. But it seems like quite a cheap feature
  // (and it has bugs :().
  const [showAiPanel] = useState(false);

  return (
    <DraggableBlock
      blockKind="paragraph"
      element={element}
      slateAttributes={attributes}
    >
      <UIParagraph placeholder={placeholder}>{children}</UIParagraph>
      {showAiPanel && (
        <ParagraphAIPanel
          paragraph={paragraph || ''}
          toggle={() => {}}
          updateParagraph={(s, op = 'replace') => {
            if (op === 'replace') {
              insertText(editor, s, { at: findNodePath(editor, element) });
            } else {
              insertNodes(
                editor,
                [
                  {
                    type: ELEMENT_PARAGRAPH,
                    id: nanoid(),
                    children: [{ text: s }],
                  } satisfies ParagraphElement,
                ],
                {
                  at: [(path?.[0] ?? 0) + 1],
                },
              );
            }
          }}
        />
      )}
    </DraggableBlock>
  );
};

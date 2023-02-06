import {
  ELEMENT_DATA_SET,
  ELEMENT_DATA_SET_ROW,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType, insertNodes } from '@decipad/editor-utils';
import { Button, StructuredInputLines } from '@decipad/ui';
import { css } from '@emotion/react';
import { findNodePath, nanoid } from '@udecode/plate';
import { Children, useCallback } from 'react';
import { DraggableBlock } from '../block-management';

export const DataSet: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_DATA_SET);

  const childrenArray = Children.toArray(children);
  const editor = useTEditorRef();

  const addMapping = useCallback(() => {
    const path = findNodePath(editor, element);
    if (!path) return;

    insertNodes(
      editor,
      {
        id: nanoid(),
        type: ELEMENT_DATA_SET_ROW,
        children: [{ text: '' }],
      },
      {
        at: [...path, element.children.length],
      }
    );
  }, [editor, element]);

  return (
    <DraggableBlock element={element} blockKind="structured" {...attributes}>
      <StructuredInputLines>
        <div css={parentStyles}>
          <div css={nameStyles}>{childrenArray[0]}</div>
          <div css={contentStyles}>
            <div>Options will go here</div>
            {childrenArray.slice(1).map((c) => (
              <div css={childStyles}>{c}</div>
            ))}
            <div>
              <Button type="secondary" onClick={addMapping}>
                + Add Mapping
              </Button>
            </div>
          </div>
        </div>
      </StructuredInputLines>
    </DraggableBlock>
  );
};

const parentStyles = css({
  display: 'flex',
});

const nameStyles = css({
  display: 'flex',
  width: 'min-content',
  border: '1px solid red',
});

const contentStyles = css({
  display: 'flex',
  flexDirection: 'column',
  border: '1px solid red',
  width: '100%',
});

const childStyles = css({
  display: 'flex',
  padding: '4px',
  border: '1px solid red',
});

import type { MyElement } from '@decipad/editor-types';
import { alwaysWritableElementTypes } from '@decipad/editor-types';
import {
  dndPreviewActions,
  useIsEditorReadOnly,
} from '@decipad/react-contexts';
import { BlockAnnotations, EditorBlock, useMergedRef } from '@decipad/ui';
import type { ComponentProps, FC, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Portal } from 'react-portal';
import { BlockErrorBoundary } from '../BlockErrorBoundary';
import { BlockSelectable } from '../BlockSelection/BlockSelectable';
import { dndStore, useDnd } from '../utils/useDnd';
import { DraggableBlockOverlay } from './DraggableBlockOverlay';
import { DragHandle } from './DragHandle';
import { AddNewLine } from './AddNewLine';
import { ContextualActions } from './ContextualActions';
import { blockSelectionStore, useBlockSelectableState } from '@udecode/plate-selection';

type DraggableBlockProps = {
  readonly element: MyElement;
  readonly children: ReactNode;
} & Pick<
  ComponentProps<typeof EditorBlock>,
  | 'blockKind'
  | 'fullWidth'
  | 'slateAttributes'
  | 'layoutDirection'
>;

export const DraggableBlock: FC<DraggableBlockProps> = ({
  children,
  element,
  blockKind,
  fullWidth,
  slateAttributes,
  layoutDirection = 'rows',
}) => {
  const readOnly = useIsEditorReadOnly();

  const blockRef = useRef<HTMLDivElement>(null);
  const ref = useMergedRef(slateAttributes?.ref, blockRef);

  const { dragRef, isDragging } = useDnd({ element });

  const draggingIds = dndStore.use.draggingIds();

  const previewHtmlRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDragging) {
      dndPreviewActions.draggingId('');
    }
  }, [isDragging]);

  const [, setBlockHighlighted] = useState(false);

  const isBeingDragged = isDragging || draggingIds.has(element.id);

  const isSelected = Boolean(blockSelectionStore.use.isSelected(element.id));

  return (
    <BlockErrorBoundary element={element}>
      {isBeingDragged && (
        <Portal>
          <DraggableBlockOverlay
            element={element}
            previewHtmlRef={previewHtmlRef}
          />
        </Portal>
      )}

      <EditorBlock
        isReadOnly={readOnly}
        isSelected={isSelected}
        contentEditable={
          !readOnly || alwaysWritableElementTypes.includes(element.type)
        }
        blockKind={blockKind}
        elementId={element.id}
        isHidden={element.isHidden}
        fullWidth={fullWidth}
        slateAttributes={slateAttributes}
        layoutDirection={layoutDirection}
        blockRef={ref}
        previewHtmlRef={previewHtmlRef}
        AddNewLine={<AddNewLine element={element} />}
        DragHandle={
          <DragHandle
            element={element}
            dragSource={dragRef}
          />
        }
        ContextualActions={<ContextualActions element={element} />}
      >
        {children}
        {document.getElementById('annotations-container') &&
          createPortal(
            <BlockAnnotations
              blockId={element.id}
              blockRef={blockRef}
              setBlockHighlighted={setBlockHighlighted}
            />,
            document.getElementById('annotations-container')!
          )}
      </EditorBlock>
    </BlockErrorBoundary>
  );
};

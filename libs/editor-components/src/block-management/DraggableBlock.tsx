import { useComputer, useNodePath } from '@decipad/editor-hooks';
import type { MyElement } from '@decipad/editor-types';
import {
  alwaysWritableElementTypes,
  useMyEditorRef,
} from '@decipad/editor-types';
import { useAnnotations } from '@decipad/notebook-state';
import {
  dndPreviewActions,
  useInsideLayoutContext,
  useIsEditorReadOnly,
  useNotebookMetaData,
} from '@decipad/react-contexts';
import {
  BlockAnnotations,
  BlockContextualActions,
  BlockContextualActionsProps,
  EditorBlock,
  useMergedRef,
} from '@decipad/ui';
import { Chat } from 'libs/ui/src/icons';
import type { ComponentProps, FC, ReactNode } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Portal } from 'react-portal';
import { BlockErrorBoundary } from '../BlockErrorBoundary';
import { BlockSelectable } from '../BlockSelection/BlockSelectable';
import { dndStore, useDnd } from '../utils/useDnd';
import { DraggableBlockOverlay } from './DraggableBlockOverlay';
import { DragHandle } from './DragHandle';
import { AddNewLine } from './AddNewLine';

type DraggableBlockProps = {
  readonly element: MyElement;
  readonly children: ReactNode;
  readonly contextualActions?: BlockContextualActionsProps['contextualActions'];
  readonly isCommentable?: boolean;
} & Pick<
  ComponentProps<typeof EditorBlock>,
  'blockKind' | 'fullWidth' | 'fullHeight' | 'slateAttributes'
>;

export const DraggableBlock: FC<DraggableBlockProps> = ({
  children,
  element,
  isCommentable: isCommentableProp = true,
  fullWidth = false,
  fullHeight = false,
  contextualActions: contextualActionsProp = [],
  blockKind,
  slateAttributes,
  layoutDirection = 'rows',
}) => {
  const readOnly = useIsEditorReadOnly();
  const insideLayout = useInsideLayoutContext();

  const setSidebar = useNotebookMetaData((s) => s.setSidebar);

  const { handleExpandedBlockId, permission } = useAnnotations();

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

  const canComment = isCommentableProp && !!permission && !insideLayout;

  const handleAnnotation = useCallback(() => {
    if (element.id == null) {
      return;
    }

    setSidebar({ type: 'annotations' });
    handleExpandedBlockId(element.id);
  }, [element.id, handleExpandedBlockId, setSidebar]);

  const [blockHighlighted, setBlockHighlighted] = useState(false);

  const contextualActions = [...contextualActionsProp];
  if (canComment) {
    contextualActions.unshift({
      id: 'comment',
      icon: <Chat />,
      onClick: handleAnnotation,
    });
  }

  const isBeingDragged = isDragging || draggingIds.has(element.id);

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
        contentEditable={
          !readOnly || alwaysWritableElementTypes.includes(element.type)
        }
        blockKind={blockKind}
        elementId={element.id}
        isHidden={element.isHidden}
        fullWidth={fullWidth}
        fullHeight={fullHeight}
        slateAttributes={slateAttributes}
        layoutDirection={layoutDirection}
        blockRef={ref}
        previewHtmlRef={previewHtmlRef}
        AddNewLine={<AddNewLine element={element} />}
        DragHandle={
          <DragHandle
            element={element}
            dragSource={dragRef}
            fullHeight={fullHeight}
          />
        }
        ContextualActions={
          <BlockContextualActions
            contextualActions={contextualActions}
            fullHeight={fullHeight}
          />
        }
      >
        <BlockSelectable element={element}>
          {/* TODO: use the hooks instead of the component. */}
          {children}
        </BlockSelectable>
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

import { FC, ReactNode, useCallback, useEffect, useRef } from 'react';
import {
  ColumnableElement,
  ELEMENT_PARAGRAPH,
  ELEMENT_H1,
  ELEMENT_H2,
  ELEMENT_H3,
  elementKinds,
  useMyEditorRef,
  ELEMENT_BLOCKQUOTE,
  MyEditor,
} from '@decipad/editor-types';
import {
  LayoutColumnBorderMode,
  LayoutColumn as UILayoutColumn,
} from '@decipad/ui';
import {
  hasLayoutAncestor,
  insertNodes,
  isColumnableKind,
  isEmptyColumn,
  smartMoveNode,
} from '@decipad/editor-utils';
import { DragItemNode } from '../utils';
import { useDrop } from 'react-dnd';
import {
  createPathRef,
  findNode,
  findNodePath,
  removeNodes,
  withoutNormalizing,
} from '@udecode/plate-common';
import { Path } from 'slate';
import { nanoid } from 'nanoid';

const showColumnBorderKinds: ColumnableElement['type'][] = [
  ELEMENT_PARAGRAPH,
  ELEMENT_H1,
  ELEMENT_H2,
  ELEMENT_H3,
  ELEMENT_BLOCKQUOTE,
];

export const hasPaddingInsideColumnKinds = showColumnBorderKinds;

/**
 * If moving a node out of a layout, leave behind an empty paragraph in its
 * place.
 */
export const maybeLeaveBehindEmptyColumn = (
  editor: MyEditor,
  fromPath: Path,
  toPath: Path,
  {
    skipSiblingCheck = false,
  }: {
    skipSiblingCheck?: boolean;
  } = {}
) => {
  if (
    hasLayoutAncestor(editor, fromPath) &&
    !Path.equals(fromPath, toPath) &&
    (skipSiblingCheck || !Path.isSibling(fromPath, toPath))
  ) {
    insertNodes(
      editor,
      [
        {
          type: ELEMENT_PARAGRAPH,
          id: nanoid(),
          children: [{ text: '' }],
        },
      ],
      { at: Path.next(fromPath) }
    );
  }
};

interface LayoutColumnProps {
  readonly element: ColumnableElement;
  readonly layoutSelected?: boolean;
  readonly children: ReactNode;
}

export const LayoutColumn: FC<LayoutColumnProps> = ({
  element,
  layoutSelected = false,
  children,
}) => {
  const editor = useMyEditorRef();
  const isEmpty = isEmptyColumn(element);

  const borderMode: LayoutColumnBorderMode = (() => {
    if (isEmpty) return 'always';
    if (!showColumnBorderKinds.includes(element.type)) return 'never';
    if (layoutSelected) return 'always';
    return 'hover';
  })();

  // Handle dropping onto an empty column
  const onDrop = useCallback(
    (item: DragItemNode) => {
      const dropPath = findNodePath(editor, element);
      if (!dropPath) return;
      const dropPathRef = createPathRef(editor, dropPath);

      const dragEntry = findNode(editor, {
        at: [],
        match: { id: item.id },
      });
      if (!dragEntry) return;
      const [, dragPath] = dragEntry;

      withoutNormalizing(editor, () => {
        maybeLeaveBehindEmptyColumn(editor, dragPath, dropPath, {
          skipSiblingCheck: true,
        });
        smartMoveNode(editor, dragPath, dropPathRef.current!, 'before');
        removeNodes(editor, { at: dropPathRef.unref()! });
      });
    },
    [editor, element]
  );

  const [{ isDragging, isOver, canDrop: rawCanDrop }, drop] = useDrop<
    DragItemNode,
    unknown,
    { isDragging: boolean; isOver: boolean; canDrop: boolean }
  >(
    {
      accept: elementKinds,
      drop: onDrop,
      collect: (monitor) => {
        const item = monitor.getItem() as DragItemNode | null;
        const isSelf = item?.id === element.id;

        return {
          isDragging: !!item,
          isOver: monitor.isOver(),
          canDrop: !!item && !isSelf && isColumnableKind(item.type),
        };
      },
    },
    [onDrop, element.id]
  );

  const canDrop = rawCanDrop && isEmpty;

  /**
   * Tricky problem here: Attaching the drop target to the LI doesn't work,
   * since the negative margin used by the DraggableBlock inside the LI causes
   * the LI to receive pointer events when the cursor is in the gap to the left
   * of a column. When the cursor is in this gap, we need DndBlockOverlay's
   * drop target to be firing instead of this one so that we can position
   * column drop lines.
   *
   * The solution is to use a DOM query to reach inside the LI and pull out an
   * element representing the inside of the DraggableBlock, one that isn't
   * affected by the negative margin shenanigans. In order to reliably update
   * the drop target, we add the element object to the deps array of the
   * useEffect.
   *
   * This is likely to be error prone, so if something is going wrong with
   * dragging onto empty columns, check this first.
   */
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (canDrop) {
      drop(ref.current?.querySelector('[data-draggable-inside]') ?? null);
    } else {
      drop(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [element, drop, isEmpty, canDrop]);

  return (
    <UILayoutColumn
      ref={ref}
      borderMode={borderMode}
      isDragging={canDrop && isDragging}
      isDragOver={isOver}
    >
      {children}
    </UILayoutColumn>
  );
};

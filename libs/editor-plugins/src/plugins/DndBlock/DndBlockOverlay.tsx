import { useRef } from 'react';
import { useDrop } from 'react-dnd';
import { useMyEditorRef, elementKinds } from '@decipad/editor-types';
import type { DragItemNode } from '@decipad/editor-components';
import type { BlockDropLocationRef } from './BlockDropLocation';
import { BlockDropLocation } from './BlockDropLocation';
import { onDropNode } from './onDropNode';

export const DndBlockOverlay = () => {
  const editor = useMyEditorRef();
  const dropLocationRef = useRef<BlockDropLocationRef>(null);

  const [{ isDragging }, drop] = useDrop<
    DragItemNode,
    unknown,
    { isDragging: boolean }
  >(
    {
      accept: elementKinds,
      drop: (item, monitor) => onDropNode(editor, item, monitor),
      collect: (monitor) => ({
        isDragging: monitor.isOver({ shallow: true }),
      }),
      hover: () => dropLocationRef.current?.update(),
    },
    [editor]
  );

  drop(document.body);

  if (!isDragging) return null;
  return <BlockDropLocation ref={dropLocationRef} />;
};

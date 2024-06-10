import { useDragLayer } from 'react-dnd';
import type { DraggableBlockOverlayProps } from '@decipad/ui';
import { DraggableBlockOverlay as UIDraggableBlockOverlay } from '@decipad/ui';

export const DraggableBlockOverlay = (
  props: Omit<DraggableBlockOverlayProps, 'position'>
) => {
  const { currentOffset } = useDragLayer((monitor) => ({
    currentOffset: monitor.getSourceClientOffset(),
  }));

  if (!currentOffset) return null;

  return <UIDraggableBlockOverlay position={currentOffset} {...props} />;
};

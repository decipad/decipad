import { cursorStore } from '@decipad/react-contexts';
import { CursorOverlay as CursorOverlayPrimitive } from '@decipad/ui';
import { CursorData, CursorOverlayProps } from '@udecode/plate-cursor';

export const CursorOverlay = (props: CursorOverlayProps<CursorData>) => {
  const cursors = cursorStore.use.cursors();

  return <CursorOverlayPrimitive {...props} cursors={cursors} />;
};

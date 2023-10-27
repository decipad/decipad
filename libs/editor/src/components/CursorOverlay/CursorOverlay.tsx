import {
  CursorData,
  CursorOverlayProps,
  CursorOverlay as PlateCursorOverlay,
} from '@udecode/plate';
import { useCursors } from '../../hooks';

// TODO: styling once plate decouples SC
export const CursorOverlay = (
  props: CursorOverlayProps<CursorData> & { tabIndex: number }
) => {
  const cursors = useCursors();

  return <PlateCursorOverlay {...props} cursors={cursors} />;
};

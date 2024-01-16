import { CursorData, CursorState, cursorStore } from '@decipad/react-contexts';
import { CursorOverlay as CursorOverlayPrimitive } from '@decipad/editor-components';
import { CursorOverlayProps } from '@udecode/plate-cursor';

// TODO: styling once plate decouples SC
export const CursorOverlay = (
  props: CursorOverlayProps<CursorData> & { tabIndex: number }
) => {
  const userCursors = cursorStore.use
    .userCursors()
    .filter((c) => c.selection.anchor.path[0] === props.tabIndex)
    .map((c) => ({
      ...c,
      selection: {
        anchor: {
          path: c.selection.anchor.path.slice(1),
          offset: c.selection.anchor.offset,
        },
        focus: {
          path: c.selection.focus.path.slice(1),
          offset: c.selection.focus.offset,
        },
      },
    }));

  const userCursorRecord = Object.fromEntries(
    userCursors.map((c) => [c.key, c])
  ) as Record<string, CursorState>;

  const dragCursor = cursorStore.use.dragCursor();

  const cursorRecord = {
    ...userCursorRecord,
    ...(dragCursor && { [dragCursor.key]: dragCursor }),
  };

  return <CursorOverlayPrimitive {...props} cursors={cursorRecord} />;
};

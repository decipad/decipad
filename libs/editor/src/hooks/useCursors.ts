import { cursorStore } from '@decipad/react-contexts';
import { useMemo } from 'react';

export function useCursors() {
  const cursors = cursorStore.use.remoteCursors();

  const translatedCursors = useMemo(() => {
    const ids = {};
    for (const [id, value] of Object.entries(cursors)) {
      ids[id] = {
        ...value,
        key: id,
        selection: {
          anchor: {
            path: value.selection.anchor.path.slice(1),
            offset: value.selection.anchor.offset,
          },
          focus: {
            path: value.selection.focus.path.slice(1),
            offset: value.selection.focus.offset,
          },
        },
      };
    }
    return ids;
  }, [cursors]);

  return translatedCursors;
}

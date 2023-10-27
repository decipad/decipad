import { cursorStore } from '@decipad/react-contexts';
import { useMemo } from 'react';

export function useCursors() {
  const cursors = cursorStore.use.remoteCursors();

  const translatedCursors = useMemo(() => {
    const ids = {};
    for (const [id, value] of Object.entries(cursors)) {
      const selection = {
        anchor: {
          path: value.selection.anchor.path.slice(1),
          offset: value.selection.anchor.offset,
        },
        focus: {
          path: value.selection.focus.path.slice(1),
          offset: value.selection.focus.offset,
        },
      };

      ids[id] = {
        ...value,
        selection,
        data: {
          ...value.data,
          ...selection,
        },
      };
    }
    return ids;
  }, [cursors]);

  return translatedCursors;
}

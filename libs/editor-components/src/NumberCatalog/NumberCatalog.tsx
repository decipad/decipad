import { useMemo } from 'react';
import { useTEditorRef } from '@decipad/editor-types';
import { NumberCatalog as UINumberCatalog } from '@decipad/ui';
import { onDragStartSmartRef } from '@decipad/editor-utils';

export function NumberCatalog() {
  const editor = useTEditorRef();
  const onDragStart = useMemo(() => onDragStartSmartRef(editor), [editor]);

  return <UINumberCatalog onDragStart={onDragStart} />;
}

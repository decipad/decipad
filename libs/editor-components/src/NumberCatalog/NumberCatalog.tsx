import { useMemo } from 'react';
import { useTEditorRef } from '@decipad/editor-types';
import { NumberCatalog as UINumberCatalog } from '@decipad/ui';
import { onDragStartSmartRef } from '@decipad/editor-utils';
import { isFlagEnabled } from '@decipad/feature-flags';

export function NumberCatalog() {
  const editor = useTEditorRef();
  const onDragStart = useMemo(() => onDragStartSmartRef(editor), [editor]);

  if (!isFlagEnabled('NUMBER_CATALOG')) {
    return null;
  }
  return <UINumberCatalog onDragStart={onDragStart} />;
}

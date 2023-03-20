import { useCallback } from 'react';
import {
  PlateComponent,
  ELEMENT_TIMELINE_TH,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { DataViewColumnHeader as UIDataViewColumnHeader } from '@decipad/ui';
import { findNodePath, getNodeString, removeNodes } from '@udecode/plate';
import { Path } from 'slate';

export const TimelineHeader: PlateComponent<{ overridePath?: Path }> = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_TIMELINE_TH);
  const editor = useTEditorRef();

  const handleColumnDelete = useCallback(() => {
    const path = findNodePath(editor, element);
    if (path) {
      removeNodes(editor, { at: path });
    }
  }, [editor, element]);

  return (
    <UIDataViewColumnHeader
      name={getNodeString(element)}
      attributes={attributes}
      onDeleteColumn={handleColumnDelete}
      alignRight={true}
      rotate={true}
    >
      {children}
    </UIDataViewColumnHeader>
  );
};

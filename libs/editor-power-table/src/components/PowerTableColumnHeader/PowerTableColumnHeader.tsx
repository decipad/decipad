import {
  ELEMENT_POWER_TH,
  PlateComponent,
  PowerTableElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { atoms } from '@decipad/ui';
import { getDefined } from '@decipad/utils';
import { Path } from 'slate';
import { findNodePath, getNodeEntry } from '@udecode/plate';
import { useDragColumn, useDropColumn } from '../../hooks';

export const PowerTableColumnHeader: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_POWER_TH);
  const editor = useTEditorRef();
  const [{ isDragging }, connectDragSource, connectDragPreview] = useDragColumn(
    editor,
    element.id
  );
  const path = getDefined(findNodePath(editor, element));
  const tablePath = Path.parent(Path.parent(path));
  const [table] = getNodeEntry<PowerTableElement>(editor, tablePath);
  const [{ isOver, overDirection }, connectDropTarget] = useDropColumn(
    editor,
    table,
    element
  );
  console.log({ isDragging, isOver, overDirection });

  return (
    <atoms.PowerTableColumnHeader
      connectDragSource={connectDragSource}
      connectDragPreview={connectDragPreview}
      connectDropTarget={connectDropTarget}
      name={element.name}
      type={element.cellType}
      attributes={attributes}
    >
      {children}
    </atoms.PowerTableColumnHeader>
  );
};

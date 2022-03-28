import {
  ELEMENT_TH,
  PlateComponent,
  TableElement,
} from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { organisms } from '@decipad/ui';
import { getTableColumnIndex, usePlateEditorRef } from '@udecode/plate';
import { useCallback } from 'react';
import { Editor, Path } from 'slate';
import { ReactEditor, useReadOnly } from 'slate-react';
import { useTableActions } from '../../contexts';

export const TableHeaderCell: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  if (element?.type !== ELEMENT_TH) {
    throw new Error('TableHeaderCell is meant to render table header cells');
  }
  const editor = usePlateEditorRef();
  const computer = useComputer();
  const readOnly = useReadOnly();
  const path = ReactEditor.findPath(editor, element);
  const nThChild = path[path.length - 1];
  const tablePath = Path.parent(Path.parent(path));
  const [tableElement] = Editor.node(editor, tablePath);
  const { onChangeColumnType, onChangeColumnWidth, onRemoveColumn } =
    useTableActions(editor, tableElement as TableElement);

  const onResizeStop = useCallback(
    (width) => {
      onChangeColumnWidth(
        getTableColumnIndex(editor, { node: element }),
        width
      );
    },
    [editor, element, onChangeColumnWidth]
  );

  return (
    <organisms.TableColumnHeader
      attributes={attributes}
      readOnly={readOnly}
      onChangeColumnType={(type) => onChangeColumnType(nThChild, type)}
      onRemoveColumn={() => onRemoveColumn(element.id)}
      parseUnit={computer.getUnitFromText.bind(computer)}
      type={element.cellType}
      handleResize={false} // TODO: enable resizing
      onResizeStop={onResizeStop}
    >
      <div {...attributes}>{children}</div>
    </organisms.TableColumnHeader>
  );
};

import {
  ELEMENT_TH,
  PlateComponent,
  TableElement,
} from '@decipad/editor-types';
import { atoms, organisms } from '@decipad/ui';
import { usePlateEditorRef } from '@udecode/plate';
import { useState } from 'react';
import { Editor, Path } from 'slate';
import { ReactEditor } from 'slate-react';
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
  const path = ReactEditor.findPath(editor, element);
  const nThChild = path[path.length - 1];
  const tablePath = Path.parent(Path.parent(path));
  const [tableElement] = Editor.first(editor, tablePath);
  const { onChangeColumnType, onRemoveColumn } = useTableActions(
    editor,
    tableElement as TableElement
  );

  const [columnMenuOpen, setColumnMenuOpen] = useState(false);
  const columnMenu = (
    <organisms.TableColumnMenu
      open={columnMenuOpen}
      onChangeOpen={setColumnMenuOpen}
      onChangeColumnType={(type) => onChangeColumnType(nThChild, type)}
      onRemoveColumn={() => onRemoveColumn(nThChild)}
      type={element.cellType}
      trigger={children}
    />
  );
  return (
    <th {...attributes}>
      <atoms.TableHeader rightSlot={columnMenu}>{children}</atoms.TableHeader>
    </th>
  );
};

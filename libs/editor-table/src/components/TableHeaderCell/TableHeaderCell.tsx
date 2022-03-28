import {
  ELEMENT_TH,
  PlateComponent,
  TableElement,
} from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { atoms, organisms } from '@decipad/ui';
import { usePlateEditorRef } from '@udecode/plate';
import { useRef, useState } from 'react';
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
  const { onChangeColumnType, onRemoveColumn } = useTableActions(
    editor,
    tableElement as TableElement
  );

  return (
    <organisms.TableColumnHeader
      {...attributes}
      readOnly={readOnly}
      onChangeColumnType={(type) => onChangeColumnType(nThChild, type)}
      onRemoveColumn={() => onRemoveColumn(nThChild)}
      parseUnit={computer.getUnitFromText.bind(computer)}
      type={element.cellType}
    >
      {children}
    </organisms.TableColumnHeader>
  );
};

import { useRef, useState } from 'react';
import { usePlateEditorRef } from '@udecode/plate';
import { ReactEditor, useReadOnly } from 'slate-react';
import { Editor, NodeEntry, Path } from 'slate';
import { molecules } from '@decipad/ui';
import {
  ELEMENT_TR,
  PlateComponent,
  TableElement,
} from '@decipad/editor-types';
import { useDropColumn, useTableActions } from '../../hooks';

export const TableRow: PlateComponent = ({ attributes, children, element }) => {
  if (element?.type !== ELEMENT_TR) {
    throw new Error('TableRow is meant to render table rows');
  }
  const editor = usePlateEditorRef();
  const path = ReactEditor.findPath(editor, element);
  const tablePath = Path.parent(path);
  const [table] = Editor.node(editor, tablePath) as NodeEntry<TableElement>;
  const { onAddColumn, onRemoveRow } = useTableActions(editor, table);

  // drop
  const rowRef = useRef<HTMLTableRowElement | null>(null);
  const [dropColumnIndex, setDropColumnIndex] = useState(-1);
  const [{ isOver }] = useDropColumn(editor, {
    rowRef,
    id: element.id,
    dropColumnIndex,
    setDropColumnIndex,
  });

  console.log('isOver:', isOver);

  const readOnly = useReadOnly();

  const firstRow = path[path.length - 1] === 1;
  if (firstRow) {
    return (
      <molecules.TableHeaderRow
        attributes={attributes}
        rowRef={rowRef}
        readOnly={readOnly}
        actionsColumn={!readOnly}
        onAddColumn={onAddColumn}
        dropColumnIndex={dropColumnIndex}
      >
        {children}
      </molecules.TableHeaderRow>
    );
  }
  return (
    <molecules.TableRow
      attributes={attributes}
      readOnly={readOnly}
      onRemove={() => onRemoveRow(element.id)}
    >
      {children}
    </molecules.TableRow>
  );
};

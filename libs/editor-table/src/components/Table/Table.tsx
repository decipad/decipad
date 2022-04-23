import { useMemo, useState } from 'react';
import { usePlateEditorRef } from '@udecode/plate';
import { ReactEditor } from 'slate-react';
import { ELEMENT_TABLE, PlateComponent } from '@decipad/editor-types';
import { organisms } from '@decipad/ui';
import { useTableActions } from '../../hooks';

export const Table: PlateComponent = ({ attributes, children, element }) => {
  if (element?.type !== ELEMENT_TABLE) {
    throw new Error('Table is meant to render table elements');
  }
  const [deleted, setDeleted] = useState(false);
  const editor = usePlateEditorRef();
  const tableActions = useTableActions(
    editor,
    ReactEditor.findPath(editor, element)
  );

  const tableHeaders = element.children[1].children;

  const columns = useMemo(
    () =>
      tableHeaders.map((th) => ({
        width: th.columnWidth,
        name: th.children[0].text,
        cellType: th.cellType,
      })),
    [tableHeaders]
  );

  if (deleted) {
    return <></>;
  }

  return (
    <div {...attributes}>
      <organisms.EditorTable
        onDelete={() => {
          setDeleted(true);
          tableActions.onDelete();
        }}
        onAddRow={tableActions.onAddRow}
        columns={columns}
      >
        {children}
      </organisms.EditorTable>
    </div>
  );
};

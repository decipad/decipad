import { useMemo } from 'react';
import { usePlateEditorRef } from '@udecode/plate';
import { ReactEditor, useReadOnly } from 'slate-react';
import { ELEMENT_TABLE, PlateComponent } from '@decipad/editor-types';
import { organisms } from '@decipad/ui';
import { useTableActions } from '../../hooks';

export const Table: PlateComponent = ({ children, element }) => {
  if (element?.type !== ELEMENT_TABLE) {
    throw new Error('Table is meant to render table elements');
  }
  const editor = usePlateEditorRef();
  const readOnly = useReadOnly();
  const tableActions = useTableActions(
    editor,
    ReactEditor.findPath(editor, element)
  );

  const tableHeaders = element.children[0].children;

  const columns = useMemo(
    () =>
      tableHeaders.map((th) => ({
        width: th.columnWidth,
        name: th.children[0].text,
        cellType: th.cellType,
      })),
    [tableHeaders]
  );

  return (
    <organisms.EditorTable
      variableName={element.variableName}
      onChangeCaption={tableActions.onChangeVariableName}
      onDelete={tableActions.onDelete}
      onAddRow={tableActions.onAddRow}
      readOnly={readOnly}
      columns={columns}
    >
      {children}
    </organisms.EditorTable>
  );
};

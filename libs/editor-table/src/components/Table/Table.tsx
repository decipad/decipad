import { useEffect, useMemo, useState } from 'react';
import { usePlateEditorRef } from '@udecode/plate';
import { ReactEditor, useReadOnly } from 'slate-react';
import { ELEMENT_TABLE, PlateComponent } from '@decipad/editor-types';
import { organisms } from '@decipad/ui';
import {
  useTableActions,
  TableContextProvider,
  useTableContext,
} from '../../contexts';

const TableContent: PlateComponent = ({ children, element }) => {
  if (element?.type !== ELEMENT_TABLE) {
    throw new Error('Table is meant to render table elements');
  }
  const editor = usePlateEditorRef();
  const readOnly = useReadOnly();
  const tableActions = useTableActions(
    editor,
    ReactEditor.findPath(editor, element)
  );
  const tableContext = useTableContext();
  const [resizingColumn, setResizingColumn] = useState<number | undefined>();
  const [resizingColumnWidth, setResizingColumnWidth] =
    useState<number | undefined>();

  useEffect(() => {
    const subscription = tableContext.columnWidthChanges.subscribe((event) => {
      const { index, width } = event || {};
      setResizingColumn(index);
      setResizingColumnWidth(width);
    });
    return () => {
      subscription.unsubscribe();
      setResizingColumn(undefined);
    };
  }, [tableContext.columnWidthChanges]);

  const tableHeaders = element?.children[0]?.children;

  const columns = useMemo(
    () =>
      tableHeaders.map((th, columnIndex) => ({
        width:
          (resizingColumn === columnIndex && resizingColumnWidth) ||
          th.columnWidth,
        name: th.children[0].text,
        cellType: th.cellType,
      })),
    [resizingColumn, resizingColumnWidth, tableHeaders]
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

export const Table: PlateComponent = (props) => {
  const { element } = props;
  if (element?.type !== ELEMENT_TABLE) {
    throw new Error('Table is meant to render table elements');
  }
  const editor = usePlateEditorRef();
  const tableActions = useTableActions(
    editor,
    ReactEditor.findPath(editor, element)
  );

  return (
    <div {...props.attributes}>
      <TableContextProvider tableActions={tableActions}>
        <TableContent {...props} />
      </TableContextProvider>
    </div>
  );
};

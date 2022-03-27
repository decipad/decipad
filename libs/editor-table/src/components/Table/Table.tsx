import { useEffect, useMemo, useState } from 'react';
import { css } from '@emotion/react';
import { usePlateEditorRef } from '@udecode/plate';
import { useReadOnly } from 'slate-react';
import { ELEMENT_TABLE, PlateComponent } from '@decipad/editor-types';
import { molecules } from '@decipad/ui';
import {
  useTableActions,
  TableContextProvider,
  useTableContext,
} from '../../contexts';

const tableStyles = css({
  border: '1px solid red',
});

const TableContent: PlateComponent = ({ children, element }) => {
  if (element?.type !== ELEMENT_TABLE) {
    throw new Error('Table is meant to render table elements');
  }
  const readOnly = useReadOnly();
  const tableActions = useTableActions(usePlateEditorRef(), element);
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

  const columnWidths = useMemo(
    () =>
      tableHeaders.map((th, columnIndex): number | undefined => {
        return (
          (resizingColumn === columnIndex && resizingColumnWidth) ||
          th.columnWidth
        );
      }),
    [resizingColumn, resizingColumnWidth, tableHeaders]
  );

  return (
    <table css={tableStyles}>
      <molecules.EditableTableCaption
        readOnly={readOnly}
        value={element.variableName}
        onChange={tableActions.onChangeVariableName}
      />
      <colgroup>
        {columnWidths.map((columnWidth, index) => (
          <col
            key={index}
            style={columnWidth ? { width: columnWidth } : undefined}
          />
        ))}
      </colgroup>
      <tbody>{children}</tbody>
    </table>
  );
};

export const Table: PlateComponent = (props) => {
  const { element } = props;
  if (element?.type !== ELEMENT_TABLE) {
    throw new Error('Table is meant to render table elements');
  }
  const editor = usePlateEditorRef();
  const tableActions = useTableActions(editor, element);

  return (
    <div {...props.attributes}>
      <TableContextProvider tableActions={tableActions}>
        <TableContent {...props} />
      </TableContextProvider>
    </div>
  );
};

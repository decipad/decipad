import { ELEMENT_TABLE, PlateComponent } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { usePlateEditorRef } from '@udecode/plate';
import { molecules } from '@decipad/ui';
import { useReadOnly } from 'slate-react';
import { useTableActions, TableContextProvider } from '../../contexts';

const tableStyles = css({
  border: '1px solid red',
});

const TableContent: PlateComponent = ({ children, element }) => {
  if (element?.type !== ELEMENT_TABLE) {
    throw new Error('Table is meant to render table elements');
  }
  const readOnly = useReadOnly();
  const tableActions = useTableActions(usePlateEditorRef(), element);
  const tableHeaders = element?.children[0]?.children;

  return (
    <table css={tableStyles}>
      <molecules.EditableTableCaption
        readOnly={readOnly}
        value={element.variableName}
        onChange={tableActions.onChangeVariableName}
      />
      <colgroup>
        {tableHeaders.map((th, index) => (
          <col
            key={index}
            style={th.columnWidth ? { width: th.columnWidth } : undefined}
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

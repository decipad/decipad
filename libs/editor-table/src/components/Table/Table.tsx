import { ELEMENT_TABLE, PlateComponent } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { usePlateEditorRef, useTableColSizes } from '@udecode/plate';
import { molecules } from '@decipad/ui';
import { useReadOnly } from 'slate-react';
import { useTableActions } from './useTableActions';
import { TableContextProvider } from '../../contexts';

const tableStyles = css({
  border: '1px solid red',
});

export const Table: PlateComponent = ({ attributes, children, element }) => {
  if (element?.type !== ELEMENT_TABLE) {
    throw new Error('Table is meant to render table elements');
  }
  const colSizes = useTableColSizes(element);
  const readOnly = useReadOnly();
  const editor = usePlateEditorRef();

  const { onChangeVariableName } = useTableActions(editor, element);

  return (
    <div {...attributes}>
      <TableContextProvider>
        <div contentEditable={false}>
          <molecules.EditableTableCaption
            readOnly={readOnly}
            value={element.variableName}
            onChange={onChangeVariableName}
          />
        </div>
        <table css={tableStyles}>
          <colgroup>
            {colSizes.map((width, index) => (
              <col key={index} style={width ? { width } : undefined} />
            ))}
          </colgroup>
          <tbody>{children}</tbody>
        </table>
      </TableContextProvider>
    </div>
  );
};

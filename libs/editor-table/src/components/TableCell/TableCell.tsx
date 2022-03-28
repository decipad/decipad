import { PlateComponent, ELEMENT_TH, ELEMENT_TD } from '@decipad/editor-types';
import { getTableColumnIndex, usePlateEditorRef } from '@udecode/plate';
import { atoms } from '@decipad/ui';
import { useTableContext } from '../../contexts';

export const TableCell: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  const type = element?.type;
  if (!element || (type !== ELEMENT_TH && type !== ELEMENT_TD)) {
    throw new Error(
      `TableCell is meant to render table cells, not ${element?.type}`
    );
  }
  const editor = usePlateEditorRef();
  const { setHoveredColIndex } = useTableContext();

  return (
    <atoms.EditableTableData attributes={attributes}>
      {children}
      <div
        contentEditable={false}
        onMouseOver={() =>
          setHoveredColIndex(getTableColumnIndex(editor, { node: element }))
        }
        onFocus={() =>
          setHoveredColIndex(getTableColumnIndex(editor, { node: element }))
        }
        onMouseOut={() => setHoveredColIndex(null)}
        onBlur={() => setHoveredColIndex(null)}
      ></div>
    </atoms.EditableTableData>
  );
};

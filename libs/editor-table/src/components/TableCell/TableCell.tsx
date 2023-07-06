/* eslint-disable @typescript-eslint/no-non-null-assertion */
import {
  ELEMENT_TD,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { CodeResult, FormulaTableData, TableData } from '@decipad/ui';
import { useColumnDropDirection } from '../../hooks';
import { useTableCell } from '../../hooks/useTableCell';
import { sanitizeColumnDropDirection } from '../../utils';
import { isCellAlignRight } from '../../utils/isCellAlignRight';

export const TableCell: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_TD);

  const {
    formulaResult,
    selected,
    editable,
    disabled,
    dropTarget,
    selectedCells,
    focused,
    unit,
    cellType,
    nodeText,
    onChangeValue,
    collapsed,
    showParseError,
    parseErrorMessage,
    category,
    dropdownResult,
    onAddOption,
    onEditOption,
    onDeleteOption,
  } = useTableCell(element);

  const editor = useTEditorRef();
  const dropDirection = useColumnDropDirection(editor, element);

  if (cellType?.kind === 'table-formula') {
    // IMPORTANT NOTE: do not remove the children elements from rendering.
    // Even though they're one element with an empty text property, their absence triggers
    // an uncaught exception in slate-react.
    // Also, be careful with the element structure:
    // https://github.com/ianstormtaylor/slate/issues/3930#issuecomment-723288696
    return (
      <FormulaTableData
        result={
          formulaResult && <CodeResult {...formulaResult} element={element} />
        }
        resultType={formulaResult && formulaResult.type.kind}
        {...attributes}
        selected={selected}
        dropDirection={sanitizeColumnDropDirection(dropDirection)}
      >
        {children}
      </FormulaTableData>
    );
  }

  return (
    <TableData
      isEditable={editable}
      disabled={disabled}
      isUserContent
      as="td"
      attributes={attributes}
      dropTarget={dropTarget}
      selected={selected}
      focused={selectedCells && selectedCells.length > 1 ? false : focused}
      collapsed={collapsed}
      unit={unit}
      type={cellType}
      value={nodeText}
      onChangeValue={onChangeValue}
      alignRight={isCellAlignRight(cellType)}
      parseError={showParseError ? parseErrorMessage : undefined}
      dropDirection={sanitizeColumnDropDirection(dropDirection)}
      dropdownOptions={{
        category,
        dropdownResult,
        onAddOption,
        onEditOption,
        onDeleteOption,
      }}
      element={element}
    >
      {children}
    </TableData>
  );
};

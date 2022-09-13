/* eslint-disable @typescript-eslint/no-non-null-assertion */
import {
  ELEMENT_TD,
  ELEMENT_TH,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { isElementOfType, useSelection } from '@decipad/editor-utils';
import {
  useInteractiveElementParseError,
  useTableColumnFormulaResultForElement,
} from '@decipad/react-contexts';
import { atoms, molecules, organisms } from '@decipad/ui';
import {
  findNodePath,
  insertText,
  isCollapsed,
  selectedCellsAtom,
} from '@udecode/plate';
import { useAtom } from 'jotai';
import { useCallback } from 'react';
import { useSelected } from 'slate-react';
import { dropLineAtom, trScope } from '../../contexts/tableAtoms';
import {
  useCellColumn,
  useColumnDropDirection,
  useDropColumn,
  useIsCellSelected,
} from '../../hooks';
import { isCellAlignRight } from '../../utils/isCellAlignRight';
import { tableScope } from '../Table/Table';

export const TableCell: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  if (
    !isElementOfType(element, ELEMENT_TH) &&
    !isElementOfType(element, ELEMENT_TD)
  ) {
    throw new Error(
      `TableCell is meant to render table cells, not ${element?.type}`
    );
  }

  const editor = useTEditorRef();
  const [selectedCells] = useAtom(selectedCellsAtom, tableScope);
  const selected = useIsCellSelected(element);
  const focused = useSelected();
  const collapsed = isCollapsed(useSelection());
  const [dropLine] = useAtom(dropLineAtom, trScope);

  const [, dropTarget] = useDropColumn(editor, element!);
  const direction = useColumnDropDirection(editor, element!);

  const formulaResult = useTableColumnFormulaResultForElement(element);

  const {
    cellType,
    editable,
    isDisabled,
    unit,
    nodeText,
    isCategorical,
    Wrapper,
    items,
  } = useCellColumn(element);

  const parseError = useInteractiveElementParseError(element.id);

  const onChangeValue = useCallback(
    (newValue: string | undefined) => {
      const path = findNodePath(editor, element);
      if (path && newValue) {
        insertText(editor, newValue, { at: path });
      }
    },
    [editor, element]
  );

  if (formulaResult != null) {
    // IMPORTANT NOTE: do not remove the children elements from rendering.
    // Even though they're one element with an empty text property, their absence triggers
    // an uncaught exception in slate-react.
    // Also, be careful with the element structure:
    // https://github.com/ianstormtaylor/slate/issues/3930#issuecomment-723288696
    return (
      <molecules.FormulaTableData
        result={<organisms.CodeResult {...formulaResult} />}
        resultType={formulaResult.type.kind}
        {...attributes}
        selected={selected}
      >
        {children}
      </molecules.FormulaTableData>
    );
  }

  return (
    <atoms.TableData
      isEditable={editable}
      disabled={isDisabled}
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
      parseError={parseError}
    >
      {dropLine === 'top' && <atoms.RowDropLine dropLine={dropLine} />}
      {direction === 'left' && (
        <atoms.ColumnDropLine dropDirection={direction} />
      )}
      {isCategorical ? (
        <Wrapper items={items}>{children}</Wrapper>
      ) : (
        <Wrapper>{children}</Wrapper>
      )}

      {direction === 'right' && (
        <atoms.ColumnDropLine dropDirection={direction} />
      )}
      {dropLine === 'bottom' && <atoms.RowDropLine dropLine={dropLine} />}
    </atoms.TableData>
  );
};

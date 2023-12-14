import { TableCellElement } from '@decipad/editor-types';
import { ReactNode, useMemo } from 'react';
import { isCellAlignRight, useCellType } from '@decipad/editor-table';
import { getNodeString } from '@udecode/plate-common';
import { CodeResult, FormulaTableData, TableData } from '@decipad/ui';
import { useTableColumnFormulaResultForCell } from '@decipad/editor-hooks';
import { formatUnit } from '@decipad/format';

export const DndCellPreview = ({
  element,
  colIndex,
  children,
}: {
  element: TableCellElement;
  colIndex: number;
  children: ReactNode;
}) => {
  const formulaResult = useTableColumnFormulaResultForCell(element);

  const cellType = useCellType(element);
  const nodeText = getNodeString(element).trim();
  const hasText = nodeText !== '';
  const isSoleNumber = nodeText === Number(nodeText).toString();

  const unit = useMemo(
    () =>
      cellType?.kind === 'number' &&
      cellType.unit?.length &&
      hasText &&
      isSoleNumber
        ? formatUnit('en-US', cellType.unit)
        : undefined,
    [cellType, hasText, isSoleNumber]
  );

  if (formulaResult != null) {
    // IMPORTANT NOTE: do not remove the children elements from rendering.
    // Even though they're one element with an empty text property, their absence triggers
    // an uncaught exception in slate-react.
    // Also, be careful with the element structure:
    // https://github.com/ianstormtaylor/slate/issues/3930#issuecomment-723288696
    return (
      <FormulaTableData
        result={<CodeResult {...formulaResult} />}
        resultType={formulaResult.type.kind}
        hiddenCounter={colIndex !== 0}
      >
        {children}
      </FormulaTableData>
    );
  }

  return (
    <TableData
      showPlaceholder={colIndex === 0}
      isUserContent
      as="td"
      unit={unit}
      alignRight={isCellAlignRight(cellType)}
    >
      {children}
    </TableData>
  );
};

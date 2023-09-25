import { useTableColumnFormulaResultForCell } from '@decipad/editor-hooks';
import { CodeResult } from '@decipad/ui';
import { SerializedType } from '@decipad/language';
import type { CellProps } from '../../types';

export const TableCellFormula = ({
  element,
}: CellProps) => {
  // Causes re-renders even when the result is the same
  const formulaResult = useTableColumnFormulaResultForCell(element);

  if (!formulaResult) return null;

  return (
    <CodeResult
      parentType={{ kind: 'table' } as SerializedType}
      {...formulaResult}
      element={element}
    />
  );
};

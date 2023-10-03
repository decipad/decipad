import { useTableColumnFormulaResultForCell } from '@decipad/editor-hooks';
import { isElementOfType } from '@decipad/editor-utils';
import {
  ELEMENT_TD,
  ELEMENT_TH,
} from '@decipad/editor-types';
import { CodeResult } from '@decipad/ui';
import { SerializedType } from '@decipad/language';
import type { CellProps } from './types';

export const CellEditorFormula = ({
  element,
}: CellProps) => {
  if (
    !isElementOfType(element, ELEMENT_TH) &&
    !isElementOfType(element, ELEMENT_TD)
  ) {
    throw new Error(
      `TableCellFormula is meant to render table cells, not ${element?.type}`
    );
  }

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

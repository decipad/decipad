/* eslint decipad/css-prop-named-variable: 0 */
import { useTableColumnFormulaResultForCell } from '@decipad/editor-hooks';
import { isElementOfType } from '@decipad/editor-utils';
import { ELEMENT_TD, ELEMENT_TH } from '@decipad/editor-types';
import { CodeResult } from '../../organisms';
import { SerializedType } from '@decipad/language';
import type { CellProps } from './types';
import { tdHorizontalPadding, tdVerticalPadding } from '../../styles/table';
import { css } from '@emotion/react';

const tableResultStyles = css({
  // Nested tables should be flush with parent cell
  margin: `-${tdVerticalPadding}px -${tdHorizontalPadding}px`,
});

export const CellEditorFormula = ({ element }: CellProps) => {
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
    <div css={[formulaResult.type.kind === 'table' && tableResultStyles]}>
      <CodeResult
        parentType={{ kind: 'table' } as SerializedType}
        {...formulaResult}
        element={element}
      />
    </div>
  );
};

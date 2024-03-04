import { useTableColumnFormulaResultForCell } from '@decipad/editor-hooks';
import { SerializedType } from '@decipad/language-types';
import { CodeResult } from '@decipad/ui';
import { cellValueContainsVariable } from '../serializeCellText';

import type { CellPlugin } from '../types';

export const computedValuePlugin: CellPlugin = {
  query: (_cellType, value) => cellValueContainsVariable(value ?? ''),
  useRenderAboveReadOnly: (children, { element, renderComputedValue }) => {
    const result = useTableColumnFormulaResultForCell(element as any);

    if (!renderComputedValue || !result) return <>{children}</>;

    return (
      <>
        <CodeResult
          parentType={{ kind: 'table' } as SerializedType}
          {...result}
          element={element as any}
        />
      </>
    );
  },
};

import { createAtomStore, TElement } from '@udecode/plate';
import { ELEMENT_TABLE, ELEMENT_TR } from '@decipad/editor-types';

export const { useTableStore } = createAtomStore(
  {
    // To show the column drag handle
    activeColIndex: null as number | null,
    selectedCells: null as TElement[] | null,
  },
  { name: 'table', scope: ELEMENT_TABLE }
);

export const { useTableRowStore } = createAtomStore(
  {
    // Drop line direction for rows (horizontal)
    dropLine: '',
  },
  { name: 'tableRow', scope: ELEMENT_TR }
);

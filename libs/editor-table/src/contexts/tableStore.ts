import { createAtomStore, TElement } from '@udecode/plate';
import { ELEMENT_TABLE, ELEMENT_TR } from '@decipad/editor-types';

export const { useTableStore } = createAtomStore(
  {
    selectedCells: null as TElement[] | null,
  },
  { name: 'table', scope: ELEMENT_TABLE }
);

export const { useTableRowStore } = createAtomStore(
  {
    // Drop line direction for rows (horizontal)
    dropLine: '',
    interLine: false,
    lastInterLine: false,
  },
  { name: 'tableRow', scope: ELEMENT_TR }
);

import {
  DECORATE_POTENTIAL_FORMULA,
  ELEMENT_PARAGRAPH,
} from '@decipad/editor-types';
import {
  assertElementType,
  filterDecorate,
  memoizeDecorate,
} from '@decipad/editor-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import { enumerate } from '@decipad/utils';
import { isText } from '@udecode/plate';
import { Range } from 'slate';
import { findPotentialFormulas } from './findPotentialFormulas';
import type { PotentialFormulaDecoration } from './interface';

export const decoratePotentialFormula = filterDecorate(
  memoizeDecorate(() => ([node, parentPath]) => {
    assertElementType(node, ELEMENT_PARAGRAPH);

    if (!isFlagEnabled('POTENTIAL_FORMULA_DETECTION')) {
      return [];
    }

    const formulas: (PotentialFormulaDecoration & Range)[] = [];

    for (const [index, child] of enumerate(node.children)) {
      if (!isText(child)) continue;
      const path = [...parentPath, index];

      for (const { anchor, focus } of findPotentialFormulas(child.text)) {
        formulas.push({
          [DECORATE_POTENTIAL_FORMULA]: true,
          anchor: { path, offset: anchor },
          focus: { path, offset: focus },
          offset: anchor,
          length: focus - anchor,
        });
      }
    }

    return formulas;
  }),
  (entry) => entry[0].type === ELEMENT_PARAGRAPH
);

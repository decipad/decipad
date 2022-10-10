import {
  createTPluginFactory,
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
import { PotentialFormulaHighlight } from './PotentialFormulaHighlight';

export interface PotentialFormulaDecoration extends Range {
  [DECORATE_POTENTIAL_FORMULA]: true;
  offset: number;
  length: number;
}

/**
 * Decorates things that look like code, so users can turn it into a formula
 *
 * Eg: 50 * 10
 */
export const createPotentialFormulaHighlightPlugin = createTPluginFactory({
  key: DECORATE_POTENTIAL_FORMULA,
  isLeaf: true,
  component: PotentialFormulaHighlight,
  decorate: filterDecorate(
    memoizeDecorate(() => ([node, parentPath]) => {
      assertElementType(node, ELEMENT_PARAGRAPH);

      if (!isFlagEnabled('POTENTIAL_FORMULA_DETECTION')) {
        return [];
      }

      const formulas: PotentialFormulaDecoration[] = [];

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
  ),
});

import { DECORATE_POTENTIAL_FORMULA } from '@decipad/editor-types';

export interface PotentialFormulaDecoration {
  [DECORATE_POTENTIAL_FORMULA]: true;
  offset: number;
  length: number;
}

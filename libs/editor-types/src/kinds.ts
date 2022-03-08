// eslint-disable-next-line import/no-self-import
import * as elementKinds from './kinds';

/* eslint-disable no-restricted-imports */
export {
  ELEMENT_BLOCKQUOTE,
  // Code
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
  ELEMENT_H1,
  ELEMENT_H2,
  ELEMENT_H3,
  ELEMENT_LI,
  ELEMENT_LIC,
  // Inline
  ELEMENT_LINK,
  ELEMENT_OL,
  // Text blocks
  ELEMENT_PARAGRAPH,
  // Lists
  ELEMENT_UL,
} from '@udecode/plate';
/* eslint-enable no-restricted-imports */

export const ELEMENT_FETCH = 'fetch-data';

export const ELEMENT_TABLE_INPUT = 'table-input';

export const ELEMENT_PLOT = 'plot';

export const ELEMENT_INPUT = 'input';

export const ELEMENT_RANGE_INPUT = 'range-input';

export type ElementKind = typeof elementKinds[keyof typeof elementKinds];

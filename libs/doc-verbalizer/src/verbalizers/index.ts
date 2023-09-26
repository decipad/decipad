import {
  ELEMENT_CODE_LINE_V2,
  ELEMENT_VARIABLE_DEF,
} from '@decipad/editor-types';
import { AnyElement } from '../../../editor-types/src/value';
import { codeLineVerbalizer } from './codeLine';
import { defVerbalizer } from './def';

type Verbalizer = (block: AnyElement) => string;

const verbalizers: Partial<Record<AnyElement['type'], Verbalizer>> = {
  [ELEMENT_CODE_LINE_V2]: codeLineVerbalizer,
  [ELEMENT_VARIABLE_DEF]: defVerbalizer,
};

export const getVerbalizer = (element: AnyElement): Verbalizer | undefined =>
  verbalizers[element.type];

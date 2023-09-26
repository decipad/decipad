import { ELEMENT_CODE_LINE_V2 } from '@decipad/editor-types';
import { AnyElement } from '../../../editor-types/src/value';
import { codeLineVerbalizer } from './codeLine';

type Verbalizer = (block: AnyElement) => string;

const verbalizers: Partial<Record<AnyElement['type'], Verbalizer>> = {
  [ELEMENT_CODE_LINE_V2]: codeLineVerbalizer,
};

export const getVerbalizer = (element: AnyElement): Verbalizer | undefined =>
  verbalizers[element.type];

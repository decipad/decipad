import DeciNumber from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { constraints } from '@decipad/language-types';
import { isInfinity } from './Infinity';

interface WithType {
  type: string;
}

export const hasType = (obj: unknown, type: string): boolean => {
  return (
    typeof obj === 'object' &&
    typeof (obj as WithType).type !== 'undefined' &&
    (obj as WithType).type === type
  );
};

export const isLogicNumber = (o: unknown): o is constraints.LogicNumber => {
  return isInfinity(o) || o instanceof DeciNumber;
};

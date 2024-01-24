import { indentString } from '@decipad/utils';
import DeciNumber from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { logic, prettyPrintAST, isNode } from '@decipad/language-types';
import { isInfinity } from './Infinity';
import { isLvar } from './LogicVar';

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

export const isLogicNumber = (o: unknown): o is logic.LogicNumber => {
  return isInfinity(o) || o instanceof DeciNumber;
};

export const vToString = (v?: logic.LogicVar | logic.Val): string => {
  if (isLvar(v)) {
    const { name } = v;
    if (typeof v === 'object' && isNode(name)) {
      return `LogicVar<AST<${indentString(prettyPrintAST(name), 4).trim()}>>`;
    }
    return `LogicVar<${name?.toString() ?? 'undefined'}>`;
  }
  return v?.toString() ?? 'undefined';
};

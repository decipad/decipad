import { VarNameToBlockMap } from './types';
import { type AST, getExprRef } from '..';
import { getIdentifierString } from '../utils';

export const maybeReplaceIdentifierWith =
  (varNameToBlockMap: VarNameToBlockMap) =>
  (identifier: AST.Identifier): string | false => {
    const name = getIdentifierString(identifier);
    const block = varNameToBlockMap.get(name);
    if (block) {
      const exprRef = getExprRef(block.id);
      if (identifier.args[0] !== exprRef) {
        const previous = identifier.args[0];
        identifier.args[0] = exprRef;
        return previous;
      }
    }
    return false;
  };

import type { IdentifiedError, IdentifiedResult } from '../types';

export const getExprRef = (blockId: string): string => {
  // simplify the block ID to a valid identifier
  return `exprRef_${blockId.replace(/[^a-zA-Z0-9]/g, '_')}`;
};

export const getExprRefSymbol = (blockId: string): string => {
  return `var:${getExprRef(blockId)}`;
};

export function shouldExposeAsExprRef({
  result,
}: IdentifiedResult | IdentifiedError) {
  return (
    result != null &&
    result.type.kind !== 'nothing' &&
    result.type.kind !== 'function'
  );
}

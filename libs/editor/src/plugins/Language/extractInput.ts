import Fraction from '@decipad/fraction';
import { AST } from '@decipad/language';
import { astNode } from '../../utils/astNode';
import { ELEMENT_INPUT } from '../../elements';

interface InteractiveInputNode {
  type: typeof ELEMENT_INPUT;
  value: number;
  variableName: string;
  children: [];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
export function isInteractiveInput(block: any): block is InteractiveInputNode {
  return (
    block?.type === ELEMENT_INPUT && typeof block?.variableName === 'string'
  );
}

export interface ExtractedInput {
  name: string;
  node: AST.Literal;
}

const weakMapMemoize = (
  fn: (arg: InteractiveInputNode) => ExtractedInput | null
) => {
  const cache = new WeakMap<InteractiveInputNode, ExtractedInput | null>();

  return (arg: InteractiveInputNode) => {
    const cached = cache.get(arg) ?? fn(arg);
    cache.set(arg, cached);
    return cached;
  };
};

export const extractInput = weakMapMemoize(
  ({ value, variableName }: InteractiveInputNode): ExtractedInput | null => {
    if (!variableName) return null;

    const node = astNode('literal', 'number' as const, new Fraction(value));

    if (node) {
      return { name: variableName, node };
    }
    return null;
  }
);

import { AST, isExpression, parseOneBlock } from '@decipad/language';
import { ELEMENT_INPUT } from '../../elements';

interface InteractiveInputNode {
  type: typeof ELEMENT_INPUT;
  value: string;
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
  node: AST.Expression;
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

    try {
      const block = parseOneBlock(value);
      if (block.args.length === 1 && isExpression(block.args[0])) {
        return { name: variableName, node: block.args[0] };
      }
      // eslint-disable-next-line no-empty
    } catch {}

    return null;
  }
);

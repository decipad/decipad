import { AST } from '@decipad/language';
import { InteractiveElement } from '@decipad/editor-types';

interface OutputNode {
  name: string;
  expression: AST.Expression;
}

type TransformerFn<T extends InteractiveElement> = (
  arg: T
) => OutputNode | null;

export const weakMapMemoizeInteractiveElementOutput = <
  T extends InteractiveElement
>(
  fn: TransformerFn<T>
): TransformerFn<T> => {
  const cache = new WeakMap<T, OutputNode | null>();

  return (arg: T) => {
    const cached = cache.get(arg) ?? fn(arg);
    cache.set(arg, cached);
    return cached;
  };
};

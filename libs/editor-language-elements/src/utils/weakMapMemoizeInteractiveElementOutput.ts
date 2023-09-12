import { Computer } from '@decipad/computer';
import { MainEditor, MyElement } from '@decipad/editor-types';

type TransformerFn<T extends MyElement, RetT> = (
  editor: MainEditor,
  computer: Computer,
  arg: T
) => RetT;

export const weakMapMemoizeInteractiveElementOutput = <
  T extends MyElement,
  RetT
>(
  fn: TransformerFn<T, RetT | Promise<RetT>>
): TransformerFn<T, Promise<RetT>> => {
  const cache = new WeakMap<T, RetT | null>();

  return async (editor: MainEditor, computer: Computer, arg: T) => {
    const cached = cache.get(arg) ?? (await fn(editor, computer, arg));
    cache.set(arg, cached);
    return cached;
  };
};

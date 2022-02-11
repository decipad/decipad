import { AST, isExpression, parseOneBlock } from '@decipad/language';
import { ELEMENT_INPUT_SLIDER } from '../../elements';

type InteractiveInputSliderNode = {
  type: typeof ELEMENT_INPUT_SLIDER;
  max: string;
  min: string;
  value: string;
  variableName: string;
  children: [];
};

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
export function isInteractiveInputSlider(
  block: any
): block is InteractiveInputSliderNode {
  return (
    block?.type === ELEMENT_INPUT_SLIDER &&
    typeof block?.variableName === 'string'
  );
}

export interface ExtractedInputSlider {
  name: string;
  node: AST.Expression;
}

const weakMapMemoize = (
  fn: (arg: InteractiveInputSliderNode) => ExtractedInputSlider | null
) => {
  const cache = new WeakMap<
    InteractiveInputSliderNode,
    ExtractedInputSlider | null
  >();

  return (arg: InteractiveInputSliderNode) => {
    const cached = cache.get(arg) ?? fn(arg);
    cache.set(arg, cached);
    return cached;
  };
};

export const extractInputSlider = weakMapMemoize(
  ({
    max,
    min,
    value,
    variableName,
  }: InteractiveInputSliderNode): ExtractedInputSlider | null => {
    if (!variableName) return null;

    try {
      const maxBlock = parseOneBlock(max);
      const minBlock = parseOneBlock(min);
      const valueBlock = parseOneBlock(value);
      if (
        maxBlock.args.length === 1 &&
        isExpression(maxBlock.args[0]) &&
        minBlock.args.length === 1 &&
        isExpression(minBlock.args[0]) &&
        valueBlock.args.length === 1 &&
        isExpression(valueBlock.args[0])
      ) {
        // TODO restrict values to dates or literal numbers (with units?)
        return { name: variableName, node: valueBlock.args[0] };
      }
      // eslint-disable-next-line no-empty
    } catch {}

    return null;
  }
);

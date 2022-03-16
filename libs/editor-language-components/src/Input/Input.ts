import {
  Element,
  InputElement,
  ELEMENT_CODE_BLOCK,
} from '@decipad/editor-types';
import { isExpression, parseOneBlock } from '@decipad/language';
import { createInputPlugin } from '@decipad/editor-plugins';
import { InteractiveLanguageElement } from '../types';
import { weakMapMemoizeInteractiveElementOutput } from '../utils/weakMapMemoizeInteractiveElementOutput';

export const Input: InteractiveLanguageElement = {
  type: ELEMENT_CODE_BLOCK,
  pluginFactory: createInputPlugin,
  resultsInNameAndExpression: true,
  getNameAndExpressionFromElement: weakMapMemoizeInteractiveElementOutput(
    (element: Element) => {
      const { variableName, value } = element as InputElement;
      if (!variableName) {
        return null;
      }
      try {
        const block = parseOneBlock(value);
        if (block.args.length === 1 && isExpression(block.args[0])) {
          return { name: variableName, expression: block.args[0] };
        }
        // eslint-disable-next-line no-empty
      } catch {}

      return null;
    }
  ),
};

import { MyElement, ELEMENT_VARIABLE_DEF } from '@decipad/editor-types';
import {
  isExpression,
  parseNumberWithUnit,
  parseOneBlock,
  parseOneExpression,
} from '@decipad/computer';
import { getNodeString } from '@udecode/plate';
import { weakMapMemoizeInteractiveElementOutput } from '../utils/weakMapMemoizeInteractiveElementOutput';

export const VariableDef = {
  type: ELEMENT_VARIABLE_DEF,
  resultsInNameAndExpression: true,
  getNameAndExpressionFromElement: weakMapMemoizeInteractiveElementOutput(
    (element: MyElement) => {
      if (element.type !== ELEMENT_VARIABLE_DEF) {
        throw new Error('element should be a variable def element');
      }
      if (element.children.length < 2) {
        return null;
      }
      const variableName = getNodeString(element.children[0]);

      if (element.variant === 'expression') {
        const value = getNodeString(element.children[1]);
        try {
          const block = parseOneBlock(value);
          if (block.args.length === 1 && isExpression(block.args[0])) {
            return { name: variableName, expression: block.args[0] };
          }
          // eslint-disable-next-line no-empty
        } catch (err) {
          console.error(err);
        }
      } else if (element.variant === 'slider') {
        const expression = getNodeString(element.children[1]);
        try {
          // We disregard the expression number as the slider number is always guaranteed to be
          // between the min/max/step bounds of the slider.
          const number = element.children[2].value;
          const [parsedNumber, rest] = parseNumberWithUnit(expression) ?? [];
          return {
            name: variableName,
            expression: parseOneExpression(
              `${parsedNumber ?? number}${rest ?? ''}`
            ),
          };
        } catch (err) {
          console.error(err);
        }
      }

      return null;
    }
  ),
};

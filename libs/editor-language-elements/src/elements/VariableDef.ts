import {
  MyElement,
  ELEMENT_VARIABLE_DEF,
  MyEditor,
} from '@decipad/editor-types';
import {
  Computer,
  isExpression,
  parseOneBlock,
  parseOneExpression,
} from '@decipad/computer';
import { getNodeString } from '@udecode/plate';
import { assertElementType } from '@decipad/editor-utils';
import { weakMapMemoizeInteractiveElementOutput } from '../utils/weakMapMemoizeInteractiveElementOutput';
import { NameAndExpressionInteractiveLanguageElement } from '../types';
import { inferType } from '../utils/inferType';

export const VariableDef: NameAndExpressionInteractiveLanguageElement = {
  type: ELEMENT_VARIABLE_DEF,
  resultsInNameAndExpression: true,
  getNameAndExpressionFromElement: weakMapMemoizeInteractiveElementOutput(
    async (_editor: MyEditor, _computer: Computer, element: MyElement) => {
      assertElementType(element, ELEMENT_VARIABLE_DEF);
      if (element.children.length < 2) {
        return [];
      }

      const { id } = element;
      const variableName = getNodeString(element.children[0]);

      const value = getNodeString(element.children[1]);
      if (element.variant === 'expression') {
        const type = inferType(value, element.coerceToType);
        const unparsedLanguage = type.coerced;
        try {
          const block = parseOneBlock(unparsedLanguage);
          if (block.args.length !== 1) {
            throw new Error(
              `Expected only one parsed block for "${unparsedLanguage}"`
            );
          }
          if (!isExpression(block.args[0])) {
            throw new Error(`"${unparsedLanguage}" is not an expression`);
          }
          return [{ id, name: variableName, expression: block.args[0] }];
        } catch (err) {
          console.error(`error parsing ${unparsedLanguage}`, err);
          console.error('inferred type was', type.type);
          const parseErrors = [
            { error: (err as Error).message, elementId: element.id },
          ];
          return [{ id, name: variableName, parseErrors }];
        }
      } else if (element.variant === 'slider') {
        try {
          return [
            {
              id,
              name: variableName,
              expression: parseOneExpression(value),
            },
          ];
        } catch (err) {
          return [
            {
              id,
              name: variableName,
              parseErrors: [
                {
                  elementId: element.id,
                  error: (err as Error).message,
                },
              ],
            },
          ];
        }
      }

      return [];
    }
  ),
};

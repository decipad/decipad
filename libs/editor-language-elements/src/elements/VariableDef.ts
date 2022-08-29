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
import { formatError } from '@decipad/format';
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
        const unparsedLanguage = type.coerce(value);
        if (type.type.kind === 'type-error') {
          const parseErrors = [
            {
              error: formatError('en-US', type.type.errorCause),
              elementId: element.id,
            },
          ];
          return [{ id, name: variableName, parseErrors }];
        }
        try {
          const block = parseOneBlock(unparsedLanguage);
          if (block.args.length === 1 && isExpression(block.args[0])) {
            return [{ id, name: variableName, expression: block.args[0] }];
          }
          // eslint-disable-next-line no-empty
        } catch (err) {
          console.error(err);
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

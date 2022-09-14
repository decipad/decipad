import {
  MyElement,
  ELEMENT_VARIABLE_DEF,
  MyEditor,
} from '@decipad/editor-types';
import { AST, Computer } from '@decipad/computer';
import { getNodeString } from '@udecode/plate';
import { assertElementType } from '@decipad/editor-utils';
import { inferType } from '@decipad/parse';
import { getDefined } from '@decipad/utils';
import { weakMapMemoizeInteractiveElementOutput } from '../utils/weakMapMemoizeInteractiveElementOutput';
import { InteractiveLanguageElement } from '../types';
import { parseElementVariableAssignment } from '../utils/parseElementVariableAssignment';

export const VariableDef: InteractiveLanguageElement = {
  type: ELEMENT_VARIABLE_DEF,
  getParsedBlockFromElement: weakMapMemoizeInteractiveElementOutput(
    async (_editor: MyEditor, computer: Computer, element: MyElement) => {
      assertElementType(element, ELEMENT_VARIABLE_DEF);

      if (element.children.length < 2 || element.variant === 'display') {
        return [];
      }

      const { id, children } = element;
      const variableName = getNodeString(children[0]);
      let expression: string | AST.Expression = getNodeString(children[1]);

      if (element.variant === 'expression') {
        const { type, coerced } = await inferType(computer, expression, {
          type: element.coerceToType,
        });
        if (type.kind === 'anything' || type.kind === 'nothing') {
          expression = {
            type: 'noop',
            args: [],
          };
        } else {
          expression = getDefined(coerced);
        }
      }

      return [parseElementVariableAssignment(id, variableName, expression)];
    }
  ),
};

import { PlatePlugin } from '@udecode/plate';
import {
  ELEMENT_CAPTION,
  ELEMENT_EXPRESSION,
  ELEMENT_VARIABLE_DEF,
} from '@decipad/editor-types';
import { atoms } from '@decipad/ui';
import { Computer } from '@decipad/language';
import { DECORATION_EXPRESSION_SYNTAX } from '../constants';
import { VariableDef, Caption, Expression } from '../components';
import { createNormalizeVariableDefPlugin } from './createNormalizeVariableDefPlugin';
import { createMigrateElementInputToVariableDefPlugin } from './createMigrateElementInputToVariableDefPlugin';
import { createNormalizeCaptionPlugin } from './createNormalizeCaptionPlugin';
import { createNormalizeExpressionPlugin } from './createNormalizeExpressionPlugin';
import { createEnterOnExpressionPlugin } from './createEnterOnExpressionPlugin';
import { decorateExpression } from '../utils/decorateExpression';

export const createVariableDefPlugin = (computer: Computer): PlatePlugin => ({
  key: ELEMENT_VARIABLE_DEF,
  isElement: true,
  component: VariableDef,
  plugins: [
    createMigrateElementInputToVariableDefPlugin(),
    createNormalizeVariableDefPlugin(),
    createNormalizeCaptionPlugin(),
    createNormalizeExpressionPlugin(),
    createEnterOnExpressionPlugin(),
    {
      key: ELEMENT_CAPTION,
      isElement: true,
      component: Caption,
    },
    {
      key: ELEMENT_EXPRESSION,
      isElement: true,
      component: Expression,
    },
    {
      key: DECORATION_EXPRESSION_SYNTAX,
      type: DECORATION_EXPRESSION_SYNTAX,
      isLeaf: true,
      decorate: decorateExpression(computer),
      component: atoms.CodeSyntax,
    },
  ],
});

import { PlatePlugin } from '@udecode/plate';
import {
  ELEMENT_CAPTION,
  ELEMENT_EXPRESSION,
  ELEMENT_VARIABLE_DEF,
} from '@decipad/editor-types';
import { Computer } from '@decipad/language';
import { decorateCodeLine } from '@decipad/editor-utils';
import { DECORATION_EXPRESSION_SYNTAX } from '../constants';
import { VariableDef, Caption, Expression } from '../components';
import { createNormalizeVariableDefPlugin } from './createNormalizeVariableDefPlugin';
import { createMigrateElementInputToVariableDefPlugin } from './createMigrateElementInputToVariableDefPlugin';
import { createNormalizeCaptionPlugin } from './createNormalizeCaptionPlugin';
import { createNormalizeExpressionPlugin } from './createNormalizeExpressionPlugin';

export const createVariableDefPlugin = (computer: Computer): PlatePlugin => ({
  key: ELEMENT_VARIABLE_DEF,
  isElement: true,
  component: VariableDef,
  // plugins: [
  //   createMigrateElementInputToVariableDefPlugin(),
  //   createNormalizeVariableDefPlugin(),
  //   createNormalizeCaptionPlugin(),
  //   createNormalizeExpressionPlugin(),
  //   {
  //     key: ELEMENT_CAPTION,
  //     isElement: true,
  //     component: Caption,
  //   },
  //   {
  //     key: ELEMENT_EXPRESSION,
  //     isElement: true,
  //     component: Expression,
  //   },
  //   {
  //     key: DECORATION_EXPRESSION_SYNTAX,
  //     type: DECORATION_EXPRESSION_SYNTAX,
  //     isLeaf: true,
  //     decorate: decorateCodeLine(computer),
  //   },
  // ],
});

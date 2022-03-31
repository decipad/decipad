import { MutableRefObject } from 'react';
import { PlatePlugin } from '@udecode/plate';
import {
  ELEMENT_CAPTION,
  ELEMENT_EXPRESSION,
  ELEMENT_VARIABLE_DEF,
} from '@decipad/editor-types';
import { getSyntaxErrorRanges } from '@decipad/editor-utils';
import { atoms } from '@decipad/ui';
import { Parser } from '@decipad/language';
import { decorateCodeLine } from './decorateCodeLine';
import { DECORATION_EXPRESSION_SYNTAX } from '../constants';
import { VariableDef, Caption, Expression } from '../components';
import { createNormalizeVariableDefPlugin } from './createNormalizeVariableDefPlugin';
import { createMigrateElementInputToVariableDefPlugin } from './createMigrateElementInputToVariableDefPlugin';
import { createNormalizeCaptionPlugin } from './createNormalizeCaptionPlugin';
import { createNormalizeExpressionPlugin } from './createNormalizeExpressionPlugin';

export const createVariableDefPlugin = (
  parseError: MutableRefObject<Parser.ParserError | undefined>
): PlatePlugin => ({
  key: ELEMENT_VARIABLE_DEF,
  isElement: true,
  component: VariableDef,
  plugins: [
    createMigrateElementInputToVariableDefPlugin(),
    createNormalizeVariableDefPlugin(),
    createNormalizeCaptionPlugin(),
    createNormalizeExpressionPlugin(),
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
      decorate: () => {
        const codeLineDecorator = decorateCodeLine();
        return (entry) => {
          const [, path] = entry;
          let decorations = codeLineDecorator(entry);
          const error = parseError.current;
          if (error) {
            decorations = decorations.concat(
              getSyntaxErrorRanges(path, {
                blockId: '',
                error,
                isSyntaxError: true,
                results: [],
              })
            );
          }
          return decorations;
        };
      },
      component: atoms.CodeSyntax,
    },
  ],
});

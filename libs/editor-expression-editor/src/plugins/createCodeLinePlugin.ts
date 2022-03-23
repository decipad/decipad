import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { PlatePlugin } from '@udecode/plate';
import { getSyntaxErrorRanges } from '@decipad/editor-utils';
import { Parser } from '@decipad/language';
import { MutableRefObject } from 'react';
import { CodeSyntax, EditableExpression } from '../components';
import { decorateCodeLine } from './decorateCodeLine';
import { DECORATION_CODE_SYNTAX } from '../constants';

export const createCodeLinePlugin = (
  parseError: MutableRefObject<Parser.ParserError | undefined>
): PlatePlugin => ({
  key: ELEMENT_CODE_LINE,
  isElement: true,
  component: EditableExpression,
  plugins: [
    {
      key: DECORATION_CODE_SYNTAX,
      type: DECORATION_CODE_SYNTAX,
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
      component: CodeSyntax,
    },
  ],
});

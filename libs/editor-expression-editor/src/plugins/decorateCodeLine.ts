import {
  isElement,
  ELEMENT_CODE_LINE,
  ELEMENT_CODE_SYNTAX,
} from '@decipad/editor-types';
import { tokenize, Token } from '@decipad/language';
import { Node, NodeEntry, Path, Range } from 'slate';

export interface CodeSyntaxRange extends Range {
  tokenType: string;
  [ELEMENT_CODE_SYNTAX]: true;
}

const withTokenToRange =
  (path: Path) =>
  (token: Token): CodeSyntaxRange | undefined => {
    if (token.type) {
      const start = token.line - 1;
      const end = start + token.text.length;
      return {
        anchor: { path, offset: start },
        focus: { path, offset: end },
        tokenType: token.type,
        [ELEMENT_CODE_SYNTAX]: true,
      };
    }
    return undefined;
  };

export const decorateCodeLine =
  () =>
  ([node, path]: NodeEntry): Range[] => {
    const ranges: CodeSyntaxRange[] = [];
    if (isElement(node) && node.type === ELEMENT_CODE_LINE) {
      const tokenToRange = withTokenToRange(path);
      for (const token of tokenize(Node.string(node))) {
        const range = tokenToRange(token);
        if (range) {
          ranges.push(range);
        }
      }
    }
    console.log('ranges:', ranges);
    return ranges;
  };

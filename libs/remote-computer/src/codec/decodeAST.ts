import type { AST } from '@decipad/language-interfaces';
import { N } from '@decipad/number';

export const decodeAST = <TNode extends AST.Node>(node: TNode): TNode => {
  switch (node.type) {
    case 'literal': {
      if (typeof node.args[0] === 'number') {
        return {
          ...node,
          value: N(node.args[1]),
        };
      }
    }
  }
};

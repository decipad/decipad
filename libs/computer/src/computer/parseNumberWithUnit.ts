import { walkAst } from '@decipad/language';
import { parseOneExpression } from '..';

export function parseNumberWithUnit(
  source: string,
  namesDefinedBefore: Set<string>
) {
  return walkAst(parseOneExpression(source), (node, path) => {
    console.log({ node, path });
  });
}

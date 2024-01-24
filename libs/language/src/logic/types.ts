// eslint-disable-next-line no-restricted-imports
import { type AST } from '@decipad/language-types';
import { type Realm } from '../interpreter/Realm';

export type EvaluateFn = (
  realm: Realm,
  node: AST.Node,
  forceNoRoot?: boolean
) => Promise<AST.NodeLogicValue>;

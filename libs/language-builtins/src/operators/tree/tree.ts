import { FullBuiltinSpec } from '../../interfaces';
import { treeFunctor } from './treeFunctor';
import { treeValue } from './treeValue';

export const tree: FullBuiltinSpec = {
  argCount: [1, 2, 3, 4],
  functorNoAutomap: treeFunctor,
  fnValuesNoAutomap: treeValue,
  explanation: 'make a sorted and aggregated tree out of a table.',
  hidden: true,
  syntax: 'tree(Table)',
  formulaGroup: 'Tables',
  example: 'tree(SalesTable)',
};

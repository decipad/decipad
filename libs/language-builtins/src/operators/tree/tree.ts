import { FullBuiltinSpec } from '../../interfaces';
import { treeFunctor } from './treeFunctor';
import { treeValue } from './treeValue';

// The tree function is used to make a sorted and aggregated tree out of a table.
// It's nor available in the user function catalog and is used internally by the system.
// It's dependent on the 4 arguments: SourceTable, Column, Aggregation, and Round.
// These are all tables and typically have been constructed by the translation of a data view into a table.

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

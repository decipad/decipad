import { Path } from 'slate';
import { TEditor, Value } from '@udecode/plate';
import { getColumnNames } from './getColumnNames';

export const getColumnName = (
  editor: TEditor<Value>,
  tablePath: Path,
  start: number
): string => {
  const columnNames = getColumnNames(editor, tablePath);
  let num = start;
  const createProposal = () => `Column${num}`;
  let proposal = createProposal();
  while (columnNames.has(proposal)) {
    num += 1;
    proposal = createProposal();
  }
  return proposal;
};

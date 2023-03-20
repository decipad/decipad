import { ColumnDesc } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
import { Identifier, IdentifierWithPerhapsColumnId } from '../types';

const isIdentifier = (
  identifier: IdentifierWithPerhapsColumnId
): identifier is Identifier => identifier.blockId != null;

const toReturnIdentifier = (
  column: ColumnDesc
): IdentifierWithPerhapsColumnId => ({
  name: `${column.tableName}.${column.columnName}`,
  type: column.result.type,
  blockId: column.blockId,
});

export const useAvailableIdentifiers = () => {
  const computer = useComputer();

  return computer.getAllColumns$.useWithSelector((columns) =>
    columns.map(toReturnIdentifier).filter(isIdentifier)
  );
};

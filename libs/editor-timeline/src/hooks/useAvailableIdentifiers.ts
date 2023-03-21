import {
  ColumnDesc,
  Computer,
  SerializedType,
  Result,
} from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';

const isColumnDescWithBlockId = (desc: ColumnDesc) => desc.blockId != null;

interface AvailableIdentifier {
  name: string;
  blockId: string;
  type?: SerializedType;
  value?: Result.OneResult;
  subIdentifiers: AvailableIdentifier[];
}

const toReturnIdentifiers = (
  computer: Computer,
  _available: AvailableIdentifier[],
  column: ColumnDesc
): AvailableIdentifier[] => {
  let available = _available;
  if (!column.blockId) {
    return available;
  }
  const { tableName } = column;
  const tableBlockId = computer.getVarBlockId(tableName);
  if (!tableBlockId) {
    return available;
  }
  let table = available.find(
    (identifier) => identifier.blockId === tableBlockId
  );
  if (!table) {
    table = {
      blockId: tableBlockId,
      name: tableName,
      subIdentifiers: [],
    };
    available = [...available, table];
  }

  const subIdentifier = table.subIdentifiers.find(
    (sub) => sub.blockId === column.blockId
  );
  if (!subIdentifier) {
    table.subIdentifiers.push({
      name: column.columnName,
      blockId: column.blockId,
      type: column.result.type,
      value: column.result.value,
      subIdentifiers: [],
    });
  }

  return available;
};

export const useAvailableIdentifiers = (): AvailableIdentifier[] => {
  const computer = useComputer();

  return computer.getAllColumns$.useWithSelector((columns) =>
    columns
      .filter(isColumnDescWithBlockId)
      .reduce(
        (available: AvailableIdentifier[], column: ColumnDesc) =>
          toReturnIdentifiers(computer, available, column),
        []
      )
  );
};

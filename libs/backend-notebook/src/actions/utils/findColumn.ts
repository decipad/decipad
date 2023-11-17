import {
  MyEditor,
  TableElement,
  TableHeaderElement,
} from '@decipad/editor-types';
import { TNodeEntry, getNode, getNodeString } from '@udecode/plate';

export const findColumn = (
  editor: MyEditor,
  tableEntry: TNodeEntry<TableElement>,
  columnName: string
): TNodeEntry<TableHeaderElement> | null => {
  const [table, tablePath] = tableEntry;
  const headerIndex = table.children[1].children.findIndex(
    (th) => getNodeString(th) === columnName
  );
  const columnPath = [...tablePath, 1, headerIndex];
  const column: TableHeaderElement | null =
    headerIndex >= 0 ? getNode(editor, columnPath) : null;
  return column ? [column, columnPath] : null;
};

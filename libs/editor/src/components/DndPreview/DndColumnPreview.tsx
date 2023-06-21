import { DragColumnItem } from '@decipad/editor-table';
import {
  ELEMENT_TABLE,
  TableElement,
  TableHeaderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { ColumnDndPreview as UIColumnDndPreview } from '@decipad/ui';
import {
  TNodeEntry,
  findNode,
  getBlockAbove,
  getNodeString,
} from '@udecode/plate';
import { CSSProperties, useMemo } from 'react';

const previewOpacity = 0.7;

const ColumnPreview = ({
  thEntry,
  tableEntry,
  style,
}: {
  style: CSSProperties;
  thEntry: TNodeEntry<TableHeaderElement>;
  tableEntry: TNodeEntry<TableElement>;
}) => {
  const [, thPath] = thEntry;
  const [tableNode] = tableEntry;

  const colIndex = thPath[thPath.length - 1];

  const tableHeaderCell: TableHeaderElement = useMemo(() => {
    const cells: TableHeaderElement[] = [];

    tableNode.children.forEach((row, rowIndex) => {
      row.children.forEach((cell, cellIndex) => {
        if (rowIndex === 0) return;

        if (cellIndex === colIndex && cell.type === 'th') {
          cells.push(cell);
        }
      });
    });

    return cells[0];
  }, [colIndex, tableNode.children]);
  // This doesn't happen, but if it does let's say Column is moving
  const children = getNodeString(tableHeaderCell) || 'Column';

  return (
    <div style={{ ...style, opacity: previewOpacity, zIndex: 1 }}>
      <UIColumnDndPreview children={children} />
    </div>
  );
};

export const DndColumnPreview = (props: {
  item: DragColumnItem;
  style: CSSProperties;
}) => {
  const { item } = props;

  const editor = useTEditorRef();

  const thEntry = useMemo(
    () =>
      findNode<TableHeaderElement>(editor, {
        match: { id: item.id },
        at: [],
      }),
    [editor, item.id]
  );

  const tableEntry = useMemo(
    () =>
      thEntry &&
      getBlockAbove<TableElement>(editor, {
        match: { type: ELEMENT_TABLE },
        at: thEntry[1],
      }),
    [editor, thEntry]
  );

  if (!thEntry || !tableEntry) return null;

  return <ColumnPreview {...props} thEntry={thEntry} tableEntry={tableEntry} />;
};

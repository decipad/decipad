import { DragColumnItem } from '@decipad/editor-table';
import { TableHeaderElement, useTEditorRef } from '@decipad/editor-types';
import { ColumnDndPreview as UIColumnDndPreview } from '@decipad/ui';
import { TNodeEntry, findNode } from '@udecode/plate';
import { CSSProperties, useMemo } from 'react';

const previewOpacity = 0.7;

const ColumnPreview = ({
  thEntry,
  style,
}: {
  style: CSSProperties;
  thEntry: TNodeEntry<TableHeaderElement>;
}) => {
  const [thElement] = thEntry;

  // This doesn't happen, but if it does let's say Column is moving
  const children = thElement.children[0].text || 'Column';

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

  if (!thEntry) return null;

  return <ColumnPreview {...props} thEntry={thEntry} />;
};

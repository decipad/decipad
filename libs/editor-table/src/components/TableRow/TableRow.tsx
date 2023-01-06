import { findNodePath, getNodeEntry, useDndNode } from '@udecode/plate';
import { Path } from 'slate';
import {
  TableHeaderRow,
  TableRow as UITableRow,
  TableStyleContext,
} from '@decipad/ui';
import {
  ELEMENT_TR,
  PlateComponent,
  TableElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { getDefined } from '@decipad/utils';
import { useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { useTableActions } from '../../hooks/tableActionsNew';
import { selectRow } from '../../utils/selectRow';
import { MAX_UNCOLLAPSED_TABLE_ROWS } from '../../constants';
import { useTableRowStore } from '../../contexts/tableStore';

const DRAG_ITEM_ROW = 'row';

export const TableRow: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_TR);
  const editor = useTEditorRef();
  const path = getDefined(findNodePath(editor, element));

  // const { isCollapsed } = useContext(TableStyleContext);

  // const isVisible = !isCollapsed || path[path.length - 1] <= MAX_UNCOLLAPSED_TABLE_ROWS + 1;
  const tablePath = useMemo(() => Path.parent(path), [path]);
  const { onRemoveRow } = useTableActions(editor, tablePath);

  const { id } = element;
  const trRef = useRef<HTMLTableRowElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const { dragRef, dropLine, isDragging } = useDndNode({
    type: DRAG_ITEM_ROW,
    id,
    nodeRef: trRef,
    preview: {
      ref: previewRef,
    },
  });

  const setDropLine = useTableRowStore().set.dropLine();

  useEffect(() => {
    setDropLine(dropLine);
  }, [dropLine, setDropLine]);

  const onRemove = useCallback(() => {
    onRemoveRow(element.id);
  }, [onRemoveRow, element.id]);

  const onSelect = useCallback(() => {
    selectRow(editor, path);
  }, [editor, path]);

  const firstRow = path[path.length - 1] === 1;
  if (firstRow) {
    return (
      <TableHeaderRow attributes={attributes} readOnly={false}>
        {children}
      </TableHeaderRow>
    );
  }
  return (
    <UITableRow
      attributes={attributes}
      readOnly={false}
      onRemove={onRemove}
      onSelect={onSelect}
      dragRef={dragRef}
      previewRef={previewRef}
      ref={trRef}
      isBeingDragged={isDragging}
      isVisible={true}
    >
      {children}
    </UITableRow>
  );
};

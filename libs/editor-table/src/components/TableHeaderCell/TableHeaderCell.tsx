import { useContext, useEffect, useMemo, useState } from 'react';
import {
  ELEMENT_TH,
  ELEMENT_VARIABLE_DEF,
  PlateComponent,
  TableElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { EditorChangeContext, useComputer } from '@decipad/react-contexts';
import { TableColumnHeader } from '@decipad/ui';
import { assertElementType, useNodePath } from '@decipad/editor-utils';
import { getNode, getNodeString } from '@udecode/plate';
import { Path } from 'slate';
import { useSelected } from 'slate-react';
import { getDefined } from '@decipad/utils';
import { concat, of } from 'rxjs';
import { selectColumn } from '../../utils/selectColumn';
import { useDragColumn } from '../../hooks/useDragColumn';
import {
  useColumnDropDirection,
  useDropColumn,
  useTableActions,
  useColumnInferredType,
} from '../../hooks';

export const TableHeaderCell: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_TH);
  const computer = useComputer();
  const editor = useTEditorRef();
  const path = getDefined(useNodePath(element));
  const nThChild = path[path.length - 1];
  const tablePath = Path.parent(Path.parent(path));
  const table = getDefined(getNode<TableElement>(editor, tablePath));
  const { onChangeColumnType, onRemoveColumn } = useTableActions(editor, table);
  const focused = useSelected();

  const { dragSource, isDragging } = useDragColumn(editor, element);
  const [{ isOver }, dropTarget] = useDropColumn(editor, element);
  const dropDirection = useColumnDropDirection(editor, element);

  const parseUnit = useMemo(
    () => computer.getUnitFromText.bind(computer),
    [computer]
  );

  const editorChanges = useContext(EditorChangeContext);

  const [cols, setCols] = useState<Array<Array<{ id: string; value: string }>>>(
    []
  );

  useEffect(() => {
    const editorChanges$ = concat(of(undefined), editorChanges);
    const sub = editorChanges$.subscribe(() => {
      const dropdowns = editor.children.filter(
        (c) => c.type === ELEMENT_VARIABLE_DEF && c.variant === 'dropdown'
      );
      const dropdownContent = dropdowns.map((d) => {
        assertElementType(d, ELEMENT_VARIABLE_DEF);
        if (d.variant !== 'dropdown') return [];
        return [
          { id: '', value: d.children[0].children[0].text },
          ...d.children[1].options,
        ];
      });
      setCols(dropdownContent);
    });
    return () => {
      sub.unsubscribe();
    };
  }, [editor.children, editorChanges]);

  const { type: inferredType } = useColumnInferredType(element);

  return (
    <TableColumnHeader
      attributes={attributes}
      readOnly={false}
      empty={getNodeString(element).length === 0}
      focused={focused}
      isFirst={nThChild === 0}
      onChangeColumnType={(newType) => onChangeColumnType(nThChild, newType)}
      onRemoveColumn={() => onRemoveColumn(element.id)}
      onSelectColumn={() => selectColumn(editor, path)}
      parseUnit={parseUnit}
      type={
        element.cellType?.kind === 'anything' ? inferredType : element.cellType
      }
      draggable={true}
      dragSource={dragSource}
      dropTarget={dropTarget}
      draggingOver={!isDragging && isOver}
      dropDirection={dropDirection}
      dropdownNames={cols}
    >
      {children}
    </TableColumnHeader>
  );
};

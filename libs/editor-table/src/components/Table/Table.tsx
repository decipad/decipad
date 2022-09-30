import { DraggableBlock } from '@decipad/editor-components';
import {
  ELEMENT_TABLE,
  PlateComponent,
  useTEditorState,
} from '@decipad/editor-types';
import { assertElementType, useNodePath } from '@decipad/editor-utils';
import { AvailableSwatchColor, EditorTable, UserIconKey } from '@decipad/ui';
import { useMemo, useState } from 'react';
import {
  EditorTableContext,
  EditorTableContextValue,
  useResult,
} from '@decipad/react-contexts';
import { formatError } from '@decipad/format';
import {
  MAX_UNCOLLAPSED_TABLE_ROWS,
  WIDE_MIN_COL_COUNT,
} from '../../constants';
import { useTable, useTableActions } from '../../hooks';
import { useSelectedCells } from './useSelectedCells';
import { TableDndProvider } from '../TableDndProvider/TableDndProvider';
import { SmartRow } from '../SmartRow';
import { useTableStore } from '../../contexts/tableStore';

export const Table: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_TABLE);
  const [deleted, setDeleted] = useState(false);

  const editor = useTEditorState();

  const {
    onDelete,
    onAddRow,
    onAddColumn,
    onChangeColumnAggregation,
    onSetCollapsed,
    onSaveColor,
    onSaveIcon,
  } = useTableActions(editor, element);
  const selectedCells = useTableStore().get.selectedCells();

  useSelectedCells();

  const { name, columns, headers, formulas, rowCount } = useTable(element);

  const blockId = element.id;

  const contextValue: EditorTableContextValue = useMemo(() => {
    return {
      blockId,
      cellTypes: columns.map((col) => col.cellType),
      columnBlockIds: columns.map((col) =>
        col.cellType?.kind === 'table-formula'
          ? formulas.find((f) => f.columnId === col.blockId)?.id ?? ''
          : col.blockId
      ),
    };
  }, [blockId, columns, formulas]);

  const tablePath = useNodePath(element);

  const result = useResult(blockId);
  const typeError =
    (result?.result?.type.kind === 'type-error' &&
      formatError('en-US', result.result.type.errorCause)) ||
    undefined;

  const wideTable = columns.length >= WIDE_MIN_COL_COUNT;

  return (
    (!deleted && (
      <div
        {...attributes}
        contentEditable={true}
        suppressContentEditableWarning
        id={blockId}
      >
        <DraggableBlock
          element={element}
          blockKind={wideTable ? 'editorWideTable' : 'editorTable'}
          onDelete={() => {
            setDeleted(true);
            onDelete();
          }}
        >
          <EditorTableContext.Provider value={contextValue}>
            <TableDndProvider editor={editor} table={element}>
              <EditorTable
                error={typeError}
                onChangeIcon={onSaveIcon}
                onChangeColor={onSaveColor}
                onSetCollapsed={onSetCollapsed}
                icon={(element.icon ?? 'Table') as UserIconKey}
                color={(element.color ?? 'Catskill') as AvailableSwatchColor}
                isCollapsed={element.isCollapsed}
                onAddRow={onAddRow}
                onAddColumn={onAddColumn}
                columns={columns}
                tableWidth={wideTable ? 'WIDE' : 'SLIM'}
                isSelectingCell={!!selectedCells}
                hiddenRowCount={
                  element.isCollapsed
                    ? Math.max(0, rowCount - MAX_UNCOLLAPSED_TABLE_ROWS)
                    : 0
                }
                smartRow={
                  <SmartRow
                    onAggregationTypeNameChange={onChangeColumnAggregation}
                    aggregationTypeNames={headers.map((h) => h.aggregation)}
                    tableName={name}
                    tablePath={tablePath}
                    columns={columns}
                  />
                }
              >
                {children}
              </EditorTable>
            </TableDndProvider>
          </EditorTableContext.Provider>
        </DraggableBlock>
      </div>
    )) ||
    null
  );
};

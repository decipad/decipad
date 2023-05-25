import { DraggableBlock } from '@decipad/editor-components';
import { useNodePath, usePathMutatorCallback } from '@decipad/editor-hooks';
import {
  ELEMENT_DATA_VIEW,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useComputer, useEditorStylesContext } from '@decipad/react-contexts';
import {
  AvailableSwatchColor,
  DataViewMenu,
  DataView as UIDataView,
  UserIconKey,
  VoidBlock,
} from '@decipad/ui';
import { ReactNode, useCallback, useMemo, useState } from 'react';
import { WIDE_MIN_COL_COUNT } from '../../constants';
import { useDataView } from '../../hooks';
import { useAvailableColumns } from '../../hooks/useAvailableColumns';
import { useSourceTableNames } from '../../hooks/useSourceTableNames';
import { DataViewColumnHeader } from '../DataViewColumnHeader';
import { DataViewData } from '../DataViewData';

export const DataView: PlateComponent<{ variableName: string }> = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_DATA_VIEW);
  const [deleted, setDeleted] = useState(false);
  const editor = useTEditorRef();

  const path = useNodePath(element);
  const saveIcon = usePathMutatorCallback(editor, path, 'icon');
  const saveColor = usePathMutatorCallback(editor, path, 'color');
  const saveExpandedGroups = usePathMutatorCallback(
    editor,
    path,
    'expandedGroups'
  );
  const saveRotated = usePathMutatorCallback(editor, path, 'rotate');
  const saveAlternateRotation = usePathMutatorCallback(
    editor,
    path,
    'alternateRotation'
  );

  const computer = useComputer();
  const blockId = element.varName || '';
  const tableName = computer.getSymbolDefinedInBlock$.use(blockId);

  const variableNames = useSourceTableNames();

  const availableColumns = useAvailableColumns(element.varName ?? '');

  const {
    onDelete,
    onVariableNameChange,
    sortedColumns,
    selectedAggregationTypes,
    selectedRoundings,
    onInsertColumn,
  } = useDataView({
    editor,
    element,
    availableColumns:
      availableColumns.status === 'success'
        ? availableColumns.result
        : undefined,
  });

  const AlwaysThrows = ({ err }: { err: Error | string }) => {
    throw err;
  };

  const wideTable = (sortedColumns?.length || 0) >= WIDE_MIN_COL_COUNT;

  const { color: defaultColor } = useEditorStylesContext();

  const onBlockDelete = useCallback(() => {
    setDeleted(true);
    onDelete();
  }, [onDelete]);

  const rotate = element.rotate ?? false;
  const headers = useMemo((): ReactNode[] => {
    // optimization: these headers are only used on rotated data views
    if (!rotate || !path) {
      return [];
    }
    return element.children[1].children.map((header, index) => (
      <DataViewColumnHeader
        element={header}
        attributes={{
          'data-slate-node': 'element',
          'data-slate-void': true,
          ref: undefined,
        }}
        overridePath={[...path, 1, index]}
      />
    ));
  }, [element.children, rotate, path]);

  return !deleted ? (
    <DraggableBlock
      element={element}
      blockKind={wideTable ? 'editorWideTable' : 'editorTable'}
      onDelete={onBlockDelete}
      {...attributes}
    >
      {availableColumns.status === 'error' ? (
        <AlwaysThrows err={availableColumns.err} />
      ) : (
        <UIDataView
          availableVariableNames={variableNames}
          variableName={element.varName || ''}
          onChangeVariableName={onVariableNameChange}
          onChangeIcon={saveIcon}
          onChangeColor={saveColor}
          icon={(element.icon ?? 'Table') as UserIconKey}
          color={(element.color ?? defaultColor) as AvailableSwatchColor}
          onRotated={saveRotated}
          rotate={rotate}
          alternateRotation={element.alternateRotation ?? false}
          onChangeAlternateRotation={saveAlternateRotation}
          data={
            (sortedColumns && tableName && (
              <DataViewData
                tableName={tableName}
                columns={sortedColumns}
                aggregationTypes={selectedAggregationTypes}
                roundings={selectedRoundings}
                expandedGroups={element.expandedGroups}
                onChangeExpandedGroups={saveExpandedGroups}
                rotate={rotate}
                headers={headers}
                alternateRotation={element.alternateRotation ?? false}
              />
            )) ||
            null
          }
        >
          {children}
          {availableColumns.status === 'success' && (
            <VoidBlock>
              <DataViewMenu
                availableColumns={availableColumns.result}
                onInsertColumn={onInsertColumn}
              />
            </VoidBlock>
          )}
        </UIDataView>
      )}
    </DraggableBlock>
  ) : null;
};

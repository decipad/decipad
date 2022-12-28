import { useCallback, useMemo, useState } from 'react';
import { DraggableBlock } from '@decipad/editor-components';
import {
  ELEMENT_DATA_VIEW,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  useElementMutatorCallback,
} from '@decipad/editor-utils';
import {
  AvailableSwatchColor,
  UserIconKey,
  DataView as UIDataView,
  DataViewMenu,
  VoidBlock,
} from '@decipad/ui';
import { useEditorStylesContext } from '@decipad/react-contexts';
import { DataViewData } from '../DataViewData';
import { useDataView } from '../../hooks';
import { WIDE_MIN_COL_COUNT } from '../../constants';

export const DataView: PlateComponent<{ variableName: string }> = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_DATA_VIEW);
  const [deleted, setDeleted] = useState(false);
  const editor = useTEditorRef();

  const saveIcon = useElementMutatorCallback(editor, element, 'icon');
  const saveColor = useElementMutatorCallback(editor, element, 'color');
  const saveExpandedGroups = useElementMutatorCallback(
    editor,
    element,
    'expandedGroups'
  );

  const {
    variableNames,
    tableName,
    onDelete,
    onVariableNameChange,
    sortedColumns,
    selectedAggregationTypes,
    onInsertColumn,
    availableColumns,
  } = useDataView({
    editor,
    element,
  });

  const wideTable = (sortedColumns?.length || 0) >= WIDE_MIN_COL_COUNT;

  const { color: defaultColor } = useEditorStylesContext();

  const onBlockDelete = useCallback(() => {
    setDeleted(true);
    onDelete();
  }, [onDelete]);

  const columnNames = useMemo(
    () => sortedColumns?.map((c) => c.name) ?? [],
    [sortedColumns]
  );

  const columnValues = useMemo(
    () => sortedColumns?.map((c) => c.value) ?? [],
    [sortedColumns]
  );

  const columnTypes = useMemo(
    () => sortedColumns?.map((c) => c.type) ?? [],
    [sortedColumns]
  );

  return !deleted ? (
    <DraggableBlock
      element={element}
      blockKind={wideTable ? 'editorWideTable' : 'editorTable'}
      onDelete={onBlockDelete}
      {...attributes}
    >
      <UIDataView
        availableVariableNames={variableNames}
        variableName={element.varName || ''}
        onChangeVariableName={onVariableNameChange}
        onChangeIcon={saveIcon}
        onChangeColor={saveColor}
        icon={(element.icon ?? 'Table') as UserIconKey}
        color={(element.color ?? defaultColor) as AvailableSwatchColor}
        data={
          (sortedColumns && tableName && (
            <DataViewData
              tableName={tableName}
              columnNames={columnNames}
              values={columnValues}
              types={columnTypes}
              aggregationTypes={selectedAggregationTypes}
              expandedGroups={element.expandedGroups}
              onChangeExpandedGroups={saveExpandedGroups}
            />
          )) ||
          null
        }
      >
        {children}
        <VoidBlock>
          <DataViewMenu
            availableColumns={availableColumns}
            onInsertColumn={onInsertColumn}
          />
        </VoidBlock>
      </UIDataView>
    </DraggableBlock>
  ) : null;
};

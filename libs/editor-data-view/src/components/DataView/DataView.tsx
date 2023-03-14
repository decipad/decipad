import { ReactNode, useCallback, useMemo, useState } from 'react';
import { DraggableBlock } from '@decipad/editor-components';
import {
  ELEMENT_DATA_VIEW,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  useElementMutatorCallback,
  useNodePath,
} from '@decipad/editor-utils';
import {
  AvailableSwatchColor,
  UserIconKey,
  DataView as UIDataView,
  DataViewMenu,
  VoidBlock,
} from '@decipad/ui';
import { useEditorStylesContext } from '@decipad/react-contexts';
import { withoutNormalizing } from '@udecode/plate';
import { DataViewData } from '../DataViewData';
import { useDataView } from '../../hooks';
import { WIDE_MIN_COL_COUNT } from '../../constants';
import { DataViewColumnHeader } from '../DataViewColumnHeader';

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
  const saveRotated = useElementMutatorCallback(editor, element, 'rotate');
  const saveRotatedAndCollapseGroups = useCallback(
    (rotate: boolean) => {
      withoutNormalizing(editor, () => {
        saveRotated(rotate);
        if (rotate) {
          saveExpandedGroups([]);
        }
      });
    },
    [editor, saveExpandedGroups, saveRotated]
  );

  const {
    variableNames,
    tableName,
    onDelete,
    onVariableNameChange,
    sortedColumns,
    selectedAggregationTypes,
    selectedRoundings,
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

  const path = useNodePath(element);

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
      <UIDataView
        availableVariableNames={variableNames}
        variableName={element.varName || ''}
        onChangeVariableName={onVariableNameChange}
        onChangeIcon={saveIcon}
        onChangeColor={saveColor}
        icon={(element.icon ?? 'Table') as UserIconKey}
        color={(element.color ?? defaultColor) as AvailableSwatchColor}
        onRotated={saveRotatedAndCollapseGroups}
        rotate={rotate}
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

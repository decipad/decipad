import {
  PlateComponent,
  ELEMENT_TIMELINE,
  useTEditorRef,
} from '@decipad/editor-types';
import { DraggableBlock } from '@decipad/editor-components';
import {
  AvailableSwatchColor,
  UserIconKey,
  DataView as UIDataView,
  DataViewMenu,
  VoidBlock,
} from '@decipad/ui';
import {
  assertElementType,
  useElementMutatorCallback,
} from '@decipad/editor-utils';
import { DataViewData } from '@decipad/editor-data-view';
import { useEditorStylesContext } from '@decipad/react-contexts';

export const Timeline: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_TIMELINE);

  const editor = useTEditorRef();
  const saveIcon = useElementMutatorCallback(editor, element, 'icon');
  const saveColor = useElementMutatorCallback(editor, element, 'color');

  const { color: defaultColor } = useEditorStylesContext();

  return (
    <DraggableBlock element={element} blockKind={'editorTable'} {...attributes}>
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
              columns={sortedColumns}
              aggregationTypes={selectedAggregationTypes}
              roundings={selectedRoundings}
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
  );
};

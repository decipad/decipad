import { useState } from 'react';
import { DraggableBlock } from '@decipad/editor-components';
import {
  ELEMENT_POWER_TABLE,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  useElementMutatorCallback,
} from '@decipad/editor-utils';
import { organisms, AvailableSwatchColor, UserIconKey } from '@decipad/ui';
import { AutocompleteName } from '@decipad/computer';
import { PowerTableData } from '../PowerTableData';
import { usePowerTable } from '../../hooks';

const isTable = (name: AutocompleteName): boolean => name.type.kind === 'table';
const varName = (name: AutocompleteName): string => name.name;

export const PowerTable: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_POWER_TABLE);
  const [deleted, setDeleted] = useState(false);
  const editor = useTEditorRef();

  const saveIcon = useElementMutatorCallback(editor, element, 'icon');
  const saveColor = useElementMutatorCallback(editor, element, 'color');

  const {
    variableNames,
    onDelete,
    onVariableNameChange,
    sortedColumns,
    selectedAggregationTypes,
  } = usePowerTable({
    editor,
    element,
  });

  return (
    <div {...attributes}>
      {!deleted && (
        <DraggableBlock
          element={element}
          blockKind="editorTable"
          onDelete={() => {
            setDeleted(true);
            onDelete();
          }}
        >
          <organisms.PowerTable
            availableVariableNames={variableNames.filter(isTable).map(varName)}
            variableName={element.varName || ''}
            onChangeVariableName={onVariableNameChange}
            onChangeIcon={saveIcon}
            onChangeColor={saveColor}
            icon={(element.icon ?? 'Table') as UserIconKey}
            color={(element.color ?? 'Catskill') as AvailableSwatchColor}
            data={
              (sortedColumns && (
                <PowerTableData
                  values={sortedColumns[2]}
                  types={sortedColumns[1]}
                  selectedAggregationTypes={selectedAggregationTypes}
                />
              )) || <span>Please select a table name</span>
            }
          >
            {children}
          </organisms.PowerTable>
        </DraggableBlock>
      )}
    </div>
  );
};

import { useMemo, useState } from 'react';
import { usePlateEditorRef } from '@udecode/plate';
import { DraggableBlock } from '@decipad/editor-components';
import { ELEMENT_POWER_TABLE, PlateComponent } from '@decipad/editor-types';
import {
  useElementMutatorCallback,
  useNamesDefinedBefore,
} from '@decipad/editor-utils';
import { organisms, AvailableSwatchColor, UserIconKey } from '@decipad/ui';
import { useExpressionResult } from '@decipad/react-contexts';
import { AST, AutocompleteName, Interpreter } from '@decipad/computer';
import { usePowerTableActions } from '../../hooks';
import { PowerTableData } from '../PowerTableData';

const isTable = (name: AutocompleteName): boolean => name.type.kind === 'table';
const varName = (name: AutocompleteName): string => name.name;

export const PowerTable: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  if (element?.type !== ELEMENT_POWER_TABLE) {
    throw new Error('Table is meant to render table elements');
  }
  const [deleted, setDeleted] = useState(false);
  const editor = usePlateEditorRef();

  const saveVariableName = useElementMutatorCallback(
    editor,
    element,
    'varName'
  );
  const saveIcon = useElementMutatorCallback(editor, element, 'icon');
  const saveColor = useElementMutatorCallback(editor, element, 'color');

  const { onDelete } = usePowerTableActions(editor, element);

  const variableNames = useNamesDefinedBefore(element.id, false);
  const expression: AST.Expression | undefined = useMemo(
    () =>
      element.varName
        ? {
            type: 'ref',
            args: [element.varName],
          }
        : undefined,
    [element.varName]
  );

  const result = useExpressionResult(expression);

  const data = result?.value as Interpreter.ResultTable | undefined;
  console.log('data:', data);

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
            onChangeVariableName={saveVariableName}
            onChangeIcon={saveIcon}
            onChangeColor={saveColor}
            icon={(element.icon ?? 'Table') as UserIconKey}
            color={(element.color ?? 'Catskill') as AvailableSwatchColor}
            data={
              (data &&
                result?.type.kind === 'table' &&
                result.type.columnTypes && (
                  <PowerTableData
                    data={data}
                    columnTypes={result.type.columnTypes}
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

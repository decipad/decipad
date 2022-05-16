import { useState } from 'react';
import { usePlateEditorRef } from '@udecode/plate';
import { DraggableBlock } from '@decipad/editor-components';
import { ELEMENT_POWER_TABLE, PlateComponent } from '@decipad/editor-types';
import {
  useElementMutatorCallback,
  useNamesDefinedBefore,
} from '@decipad/editor-utils';
import {
  atoms,
  organisms,
  AvailableSwatchColor,
  UserIconKey,
} from '@decipad/ui';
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

  const expression: AST.Expression | undefined = element.varName
    ? {
        type: 'ref',
        args: [element.varName],
      }
    : undefined;
  const variableNames = useNamesDefinedBefore(element.id, false);

  const result = useExpressionResult(expression);

  if (result && result?.type.kind !== 'table') {
    return <atoms.ErrorMessage message="result is not a table" />;
  }

  const data = result?.value as Interpreter.ResultTable | undefined;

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
              data &&
              result?.type.kind === 'table' &&
              result.type.columnTypes && (
                <PowerTableData
                  data={data}
                  columnTypes={result.type.columnTypes}
                />
              )
            }
          >
            {children}
          </organisms.PowerTable>
        </DraggableBlock>
      )}
    </div>
  );
};

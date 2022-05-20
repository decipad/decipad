import { useEffect, useMemo, useState } from 'react';
import { DraggableBlock } from '@decipad/editor-components';
import {
  ELEMENT_POWER_TABLE,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  useElementMutatorCallback,
  useNamesDefinedBefore,
} from '@decipad/editor-utils';
import { organisms, AvailableSwatchColor, UserIconKey } from '@decipad/ui';
import { useExpressionResult } from '@decipad/react-contexts';
import {
  AST,
  AutocompleteName,
  Interpreter,
  SerializedType,
} from '@decipad/computer';
import { usePowerTableActions } from '../../hooks';
import { PowerTableData } from '../PowerTableData';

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

  const { onDelete, onVariableNameChange, setDataColumns } =
    usePowerTableActions(editor, element);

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

  let data: Interpreter.ResultTable | undefined;
  let columnNames: string[] | undefined;
  let columnTypes: SerializedType[] | undefined;

  if (result?.type.kind === 'table' && result.value) {
    data = result.value as Interpreter.ResultTable;
    columnNames = result?.type.columnNames;
    columnTypes = result?.type.columnTypes;
  }

  useEffect(() => {
    if (columnTypes && columnNames) {
      const types = columnTypes;
      const names = columnNames;
      if (types.length !== names.length) {
        throw new Error(
          'Expected column types and names to be of the same length'
        );
      }
      setDataColumns(
        types.map((type, index) => ({
          type,
          name: names[index],
        }))
      );
    }
  }, [columnNames, columnTypes, setDataColumns]);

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

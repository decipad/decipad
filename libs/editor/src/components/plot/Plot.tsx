import { useState, useEffect } from 'react';
import { useEditorState } from '@udecode/plate';
import { dequal } from 'dequal';
import { useReadOnly } from 'slate-react';
import { useResults } from '@decipad/react-contexts';
import { organisms } from '@decipad/ui';
import { Result } from '@decipad/language';
import { ELEMENT_PLOT } from '@decipad/editor-types';
import type { ComponentProps } from 'react';
import { noop } from '@decipad/utils';
import { PlateComponent } from '../../types';
import { useComputer } from '../../contexts/Computer';
import { specFromType, resultToPlotResultData } from './plotUtils';
import { useElementMutatorCallback } from '../../utils/useElementMutatorCallback';
import { DraggableBlock } from '../block-management';

export const PlotBlock: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  if (!element || element.type !== ELEMENT_PLOT) {
    throw new Error('PlotBlock is meant to render plot elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('PlotBlock is not a leaf');
  }
  const [error, setError] = useState<string | undefined>();
  const [sourceVarNameOptions, setSourceVarNameOptions] = useState<string[]>(
    []
  );
  const [columnNameOptions, setColumnNameOptions] = useState<string[]>([]);

  const editor = useEditorState();

  const { blockResults } = useResults();
  const computer = useComputer();

  const setSourceVarName = useElementMutatorCallback(
    'sourceVarName',
    editor,
    element
  );
  const setMarkType = useElementMutatorCallback('markType', editor, element);
  const setXColumnName = useElementMutatorCallback(
    'xColumnName',
    editor,
    element
  );
  const setYColumnName = useElementMutatorCallback(
    'yColumnName',
    editor,
    element
  );
  const setSizeColumnName = useElementMutatorCallback(
    'sizeColumnName',
    editor,
    element
  );
  const setColorColumnName = useElementMutatorCallback(
    'colorColumnName',
    editor,
    element
  );

  const setThetaColumnName = useElementMutatorCallback(
    'thetaColumnName',
    editor,
    element
  );

  useEffect(() => {
    const names = computer.getNamesDefinedBefore([element.id, 0], false);
    const tableNames = names
      .filter((name) => name.type.kind === 'table')
      .map((name) => name.name);
    if (!dequal(sourceVarNameOptions, tableNames)) {
      setSourceVarNameOptions(tableNames);
    }
  }, [
    computer,
    element.id,
    sourceVarNameOptions,
    blockResults, // important dep, as to get called every time something changes in the computer
  ]);

  const readOnly = useReadOnly();

  useEffect(() => {
    (async () => {
      const names = await computer.getNamesDefinedBefore(
        [element.id, 0],
        false
      );
      const name = names.find(
        (varName) => varName.name === element.sourceVarName
      );
      if (!name) {
        return;
      }
      const { type } = name;
      if (type.kind !== 'table') {
        return;
      }
      const candidates = type.columnNames;
      if (!dequal(columnNameOptions, candidates)) {
        setColumnNameOptions(candidates);
      }
    })();
  }, [
    computer,
    element.id,
    element.sourceVarName,
    columnNameOptions,
    blockResults, // important dep, as to get called every time something changes in the computer
  ]);

  const identifiedResult = blockResults[element.id];
  const result = identifiedResult?.results[0];
  const plotResult: ComponentProps<typeof organisms.PlotBlock>['result'] = {
    spec: specFromType(result?.type, element),
    data: resultToPlotResultData(result as Result<'table'>, element),
    onError: (err: Error) => setError(err.message),
    onNewView: noop,
  };

  const {
    sourceVarName,
    xColumnName,
    yColumnName,
    sizeColumnName,
    colorColumnName,
    thetaColumnName,
    markType,
  } = element;

  // IMPORTANT NOTE: do not remove the children elements from rendering.
  // Even though they're one element with an empty text property, their absence triggers
  // an uncaught exception in slate-react.
  // Also, be careful with the element structure:
  // https://github.com/ianstormtaylor/slate/issues/3930#issuecomment-723288696

  return (
    <div {...attributes}>
      <div contentEditable={false}>
        {children}
        <DraggableBlock element={element} blockKind="plot">
          <organisms.PlotBlock
            readOnly={readOnly} // TODO: get this from somewhere
            errorMessage={identifiedResult?.error?.message || error}
            plotParams={{
              sourceVarNameOptions,
              columnNameOptions,
              sourceVarName,
              markType,
              xColumnName,
              yColumnName,
              sizeColumnName,
              colorColumnName,
              thetaColumnName,
              setSourceVarName,
              setMarkType,
              setXColumnName,
              setYColumnName,
              setSizeColumnName,
              setColorColumnName,
              setThetaColumnName,
            }}
            result={plotResult}
          />
        </DraggableBlock>
      </div>
    </div>
  );
};

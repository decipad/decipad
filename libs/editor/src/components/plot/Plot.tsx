import { useCallback, useState, useEffect } from 'react';
import { Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { useEditorState } from '@udecode/plate';
import { dequal } from 'dequal';
import { useResults } from '@decipad/react-contexts';
import { organisms, PlotResultProps } from '@decipad/ui';
import { Result } from '@decipad/language';
import { ELEMENT_PLOT } from '@decipad/editor-types';
import { PlateComponent } from '../../types';
import { useComputer } from '../../contexts/Computer';
import { specFromType, resultToPlotResultData } from './utils';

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

  const setSourceVarName = useCallback(
    (sourceVarName: string) => {
      const at = ReactEditor.findPath(editor, element);
      Transforms.setNodes(editor, { sourceVarName } as typeof element, {
        at,
      });
    },
    [editor, element]
  );

  const setXColumnName = useCallback(
    (xColumnName: string) => {
      const at = ReactEditor.findPath(editor, element);
      Transforms.setNodes(editor, { xColumnName } as typeof element, {
        at,
      });
    },
    [editor, element]
  );

  const setYColumnName = useCallback(
    (yColumnName: string) => {
      const at = ReactEditor.findPath(editor, element);
      Transforms.setNodes(editor, { yColumnName } as typeof element, {
        at,
      });
    },
    [editor, element]
  );

  useEffect(() => {
    (async () => {
      const names = await computer.getNamesDefinedBefore([element.id, 0]);
      const tableNames = names
        .filter((name) => name.type.kind === 'table')
        .map((name) => name.name);
      if (!dequal(sourceVarNameOptions, tableNames)) {
        setSourceVarNameOptions(tableNames);
      }
    })();
  }, [
    computer,
    element.id,
    sourceVarNameOptions,
    blockResults, // important dep, as to get called every time something changes in the computer
  ]);

  useEffect(() => {
    (async () => {
      const names = await computer.getNamesDefinedBefore([element.id, 0]);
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
  const display = {
    sourceVarName: element.sourceVarName,
    xColumnName: element.xColumnName,
    yColumnName: element.yColumnName,
  };
  const plotResult: PlotResultProps = {
    spec: specFromType(result?.type, display),
    data: resultToPlotResultData(result as Result<'table'>, display),
    onError: (err) => setError(err.message),
  };

  // IMPORTANT NOTE: do not remove the children elements from rendering.
  // Even though they're one element with an empty text property, their absence triggers
  // an uncaught exception in slate-react.
  // Also, be careful with the element structure:
  // https://github.com/ianstormtaylor/slate/issues/3930#issuecomment-723288696

  return (
    <div {...attributes}>
      <div contentEditable={false}>
        {children}
        <organisms.PlotBlock
          readOnly={false} // TODO: get this from somewhere
          errorMessage={identifiedResult?.error?.message || error}
          sourceVarNameOptions={sourceVarNameOptions}
          columnNameOptions={columnNameOptions}
          sourceVarName={element.sourceVarName}
          setSourceVarName={setSourceVarName}
          xColumnName={element.xColumnName}
          setXColumnName={setXColumnName}
          yColumnName={element.yColumnName}
          setYColumnName={setYColumnName}
          result={plotResult}
        />
      </div>
    </div>
  );
};

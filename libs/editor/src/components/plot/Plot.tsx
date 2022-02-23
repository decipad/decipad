import { useCallback, useState, useEffect } from 'react';
import { Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { useEditorState } from '@udecode/plate';
import { dequal } from 'dequal';
import { useResults } from '@decipad/react-contexts';
import { organisms } from '@decipad/ui';
import { Result } from '@decipad/language';
import { ELEMENT_PLOT, PlotElement } from '@decipad/editor-types';
import { PlateComponent } from '../../types';
import { useComputer } from '../../contexts/Computer';
import { specFromType, resultToPlotResultData } from './plotUtils';

const useMutatorCallback = (
  propName: keyof PlotElement,
  editor: ReactEditor,
  element: PlotElement
) => {
  return useCallback(
    (newValue: string) => {
      const at = ReactEditor.findPath(editor, element);
      const mutation: Partial<PlotElement> = {
        [propName]: newValue,
      };
      Transforms.setNodes(editor, mutation, {
        at,
      });
    },
    [editor, element, propName]
  );
};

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

  const setSourceVarName = useMutatorCallback('sourceVarName', editor, element);
  const setMarkType = useMutatorCallback('markType', editor, element);
  const setXColumnName = useMutatorCallback('xColumnName', editor, element);
  const setYColumnName = useMutatorCallback('yColumnName', editor, element);
  const setSizeColumnName = useMutatorCallback(
    'sizeColumnName',
    editor,
    element
  );
  const setColorColumnName = useMutatorCallback(
    'colorColumnName',
    editor,
    element
  );

  useEffect(() => {
    (async () => {
      const names = await computer.getNamesDefinedBefore(
        [element.id, 0],
        false
      );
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
  const plotResult: organisms.IPlotResult = {
    spec: specFromType(result?.type, element),
    data: resultToPlotResultData(result as Result<'table'>, element),
    onError: (err: Error) => setError(err.message),
    onNewView: () => setError(''),
  };

  const {
    sourceVarName,
    xColumnName,
    yColumnName,
    sizeColumnName,
    colorColumnName,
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
        <organisms.PlotBlock
          readOnly={false} // TODO: get this from somewhere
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
            setSourceVarName,
            setMarkType,
            setXColumnName,
            setYColumnName,
            setSizeColumnName,
            setColorColumnName,
          }}
          result={plotResult}
        />
      </div>
    </div>
  );
};

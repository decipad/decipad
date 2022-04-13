import { useEffect, useState } from 'react';
import { ReactEditor } from 'slate-react';
import { dequal } from 'dequal';
import { PlotElement } from '@decipad/editor-types';
import { Computer, InBlockResult, Result } from '@decipad/language';
import { useElementMutatorCallback } from '@decipad/slate-react-utils';
import {
  enhanceSpecFromWideData,
  resultToPlotResultData,
  specFromType,
} from './plotUtils';
import { defaultPlotSpec } from './defaultPlotSpec';
import type { PlotSpec, PlotData } from './plotUtils';
import { normalizePlotSpec } from './normalizePlotSpec';

type StringSetter = (value: string) => void;

type PlotParams = Omit<PlotElement, 'children' | 'id' | 'type'> & {
  sourceVarNameOptions: string[];
  columnNameOptions: string[];
  setSourceVarName: StringSetter;
  setMarkType: StringSetter;
  setXColumnName: StringSetter;
  setYColumnName: StringSetter;
  setSizeColumnName: StringSetter;
  setColorColumnName: StringSetter;
  setThetaColumnName: StringSetter;
};

type UsePlotReturn = {
  spec?: PlotSpec;
  data?: PlotData;
  plotParams: PlotParams;
};

interface UsePlotProps {
  editor: ReactEditor;
  computer: Computer;
  element: PlotElement;
  result: InBlockResult;
}

export const usePlot = ({
  editor,
  computer,
  element,
  result,
}: UsePlotProps): UsePlotReturn => {
  const [sourceVarNameOptions, setSourceVarNameOptions] = useState<string[]>(
    []
  );
  const [columnNameOptions, setColumnNameOptions] = useState<string[]>([]);

  useEffect(() => {
    const names = computer.getNamesDefinedBefore([element.id, 0], false);
    const tableNames = names
      .filter((name) => name.type.kind === 'table')
      .map((name) => name.name);
    if (!dequal(sourceVarNameOptions, tableNames)) {
      setSourceVarNameOptions(tableNames);
    }
  }, [computer, element.id, sourceVarNameOptions]);

  useEffect(() => {
    const names = computer.getNamesDefinedBefore([element.id, 0], false);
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
  }, [computer, element.id, element.sourceVarName, columnNameOptions]);

  let spec = normalizePlotSpec(
    defaultPlotSpec(result?.type, specFromType(result?.type, element))
  );
  console.log('spec:', spec);
  const data = resultToPlotResultData(result as Result<'table'>, element);
  spec = spec && data && enhanceSpecFromWideData(spec, data);

  const plotParams: PlotParams = {
    sourceVarNameOptions,
    columnNameOptions,
    setSourceVarName: useElementMutatorCallback(
      editor,
      element,
      'sourceVarName'
    ),
    setMarkType: useElementMutatorCallback(editor, element, 'markType'),
    setXColumnName: useElementMutatorCallback(editor, element, 'xColumnName'),
    setYColumnName: useElementMutatorCallback(editor, element, 'yColumnName'),
    setSizeColumnName: useElementMutatorCallback(
      editor,
      element,
      'sizeColumnName'
    ),
    setColorColumnName: useElementMutatorCallback(
      editor,
      element,
      'colorColumnName'
    ),
    setThetaColumnName: useElementMutatorCallback(
      editor,
      element,
      'thetaColumnName'
    ),
    ...element,
  };

  return { spec, data, plotParams };
};

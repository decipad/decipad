import { ReactEditor } from 'slate-react';
import { PlotElement } from '@decipad/editor-types';
import { InBlockResult, AutocompleteName } from '@decipad/computer';
import {
  useElementMutatorCallback,
  useNamesDefinedBefore,
} from '@decipad/editor-utils';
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
  setColorScheme: StringSetter;
};

type UsePlotReturn = {
  spec?: PlotSpec;
  data?: PlotData;
  plotParams: PlotParams;
};

interface UsePlotProps {
  editor: ReactEditor;
  element: PlotElement;
  result: InBlockResult | undefined;
}

const isTable = (name: AutocompleteName) => name.type.kind === 'table';

export const usePlot = ({
  editor,
  element,
  result,
}: UsePlotProps): UsePlotReturn => {
  const names = useNamesDefinedBefore([element.id, 0], false).filter(isTable);
  const table = names.find((varName) => varName.name === element.sourceVarName);
  const columns =
    (table?.type.kind === 'table' && table.type.columnNames) || [];

  let spec = normalizePlotSpec(
    defaultPlotSpec(result?.type, specFromType(result?.type, element))
  );
  const data = resultToPlotResultData(result, element);
  spec = spec && data && enhanceSpecFromWideData(spec, data);

  const plotParams: PlotParams = {
    sourceVarNameOptions: names.map((name) => name.name),
    columnNameOptions: columns,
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
    setColorScheme: useElementMutatorCallback(editor, element, 'colorScheme'),
    ...element,
  };

  return { spec, data, plotParams };
};

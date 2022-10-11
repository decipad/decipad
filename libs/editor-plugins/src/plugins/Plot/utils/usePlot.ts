import { PlotElement, useTEditorRef } from '@decipad/editor-types';
import { Computer, AutocompleteName, getExprRef } from '@decipad/computer';
import {
  useElementMutatorCallback,
  useElementRef,
} from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import { useMemo } from 'react';
import type { PlotData, PlotSpec } from './plotUtils';
import {
  enhanceSpecFromWideData,
  resultToPlotResultData,
  specFromType,
} from './plotUtils';
import { defaultPlotSpec } from './defaultPlotSpec';
import { normalizePlotSpec } from './normalizePlotSpec';

type StringSetter = (value: string) => void;

export type PlotParams = Omit<PlotElement, 'children' | 'id' | 'type'> & {
  sourceVarNameOptions: string[];
  sourceExprRefOptions: string[];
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

type AutocompleteNameWithExpRef = AutocompleteName & {
  exprRef: string;
};

const autocompleteNameToExprRef = (
  computer: Computer,
  table: AutocompleteName
): AutocompleteNameWithExpRef => {
  return {
    ...table,
    exprRef: getExprRef(computer.getVarBlockId(table.name) ?? ''),
  };
};

const isTable = (name: AutocompleteName) =>
  !name.name.includes('.') && name.type.kind === 'table';

const shapes = ['point', 'circle', 'square', 'tick'] as const;

export type Shape = typeof shapes[number];

export const usePlot = (element: PlotElement): UsePlotReturn => {
  const editor = useTEditorRef();
  const computer = useComputer();

  const names = computer.getNamesDefined$.useWithSelector((n) =>
    n.filter(isTable).map((table) => autocompleteNameToExprRef(computer, table))
  );

  const source = computer.getVarResult$.use(element.sourceVarName)?.result;

  const columns =
    (source?.type.kind === 'table' && source.type.columnNames) || [];

  let spec = normalizePlotSpec(
    defaultPlotSpec(
      computer,
      source?.type,
      specFromType(computer, source?.type, element)
    )
  );
  const data = resultToPlotResultData(source, element);

  spec = spec && data && enhanceSpecFromWideData(spec, data);

  const elementRef = useElementRef(element);
  const setMarkType = useElementMutatorCallback(editor, elementRef, 'markType');

  const shape = useMemo(() => {
    if (shapes.includes(element.markType as Shape)) {
      return element.markType;
    }
    return undefined;
  }, [element.markType]);

  const plotParams: PlotParams = {
    sourceVarNameOptions: names.map((name) => name.name),
    sourceExprRefOptions: names.map((name) => name.exprRef),
    columnNameOptions: columns,
    setSourceVarName: useElementMutatorCallback(
      editor,
      elementRef,
      'sourceVarName'
    ),
    setMarkType,
    setXColumnName: useElementMutatorCallback(
      editor,
      elementRef,
      'xColumnName'
    ),
    setYColumnName: useElementMutatorCallback(
      editor,
      elementRef,
      'yColumnName'
    ),
    setSizeColumnName: useElementMutatorCallback(
      editor,
      elementRef,
      'sizeColumnName'
    ),
    setColorColumnName: useElementMutatorCallback(
      editor,
      elementRef,
      'colorColumnName'
    ),
    setThetaColumnName: useElementMutatorCallback(
      editor,
      elementRef,
      'thetaColumnName'
    ),
    setColorScheme: useElementMutatorCallback(
      editor,
      elementRef,
      'colorScheme'
    ),
    ...element,
    setShape: setMarkType,
    shape,
  };

  return { spec, data, plotParams };
};

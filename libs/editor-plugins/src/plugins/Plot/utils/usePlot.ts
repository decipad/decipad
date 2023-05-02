import {
  AutocompleteName,
  Computer,
  SerializedType,
  getExprRef,
  isTable as isComputerTable,
} from '@decipad/computer';
import { PlotElement, useTEditorRef } from '@decipad/editor-types';
import { useNodePath, usePathMutatorCallback } from '@decipad/editor-utils';
import { useComputer, useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes } from '@decipad/ui';
import _ from 'lodash';
import { useEffect, useMemo } from 'react';
import { useResolved } from '@decipad/react-utils';
import { defaultPlotSpec } from './defaultPlotSpec';
import { normalizePlotSpec } from './normalizePlotSpec';
import {
  enhanceSpecFromWideData,
  resultToPlotResultData,
  specFromType,
} from './plotUtils';
import type { PlotData, PlotSpec } from './plotUtils.interface';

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
  setY2ColumnName: StringSetter;
};

type UsePlotReturn = {
  spec?: PlotSpec;
  data?: PlotData;
  plotParams: PlotParams;
  repeatedColumns: string[];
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
  !name.name.includes('.') && isComputerTable(name.type);

const shapes = ['point', 'circle', 'square', 'tick'] as const;

export type Shape = typeof shapes[number];

export const usePlot = (element: PlotElement): UsePlotReturn | undefined => {
  const [isDarkMode] = useThemeFromStore();
  const editor = useTEditorRef();
  const computer = useComputer();
  const path = useNodePath(element);

  const names = computer.getNamesDefined$.useWithSelector((n) =>
    n.filter(isTable).map((table) => autocompleteNameToExprRef(computer, table))
  );

  const source = computer.getVarResult$.use(element.sourceVarName)?.result;
  const sourceType: SerializedType | undefined = source?.type;

  const data = useResolved(
    useMemo(() => resultToPlotResultData(source, element), [element, source])
  );

  const spec = useMemo(() => {
    const normalizedSpec = normalizePlotSpec(
      defaultPlotSpec(
        computer,
        source?.type,
        specFromType(computer, source?.type, element)
      )
    );
    if (normalizedSpec && data) {
      return enhanceSpecFromWideData(normalizedSpec, data);
    }
    return normalizedSpec;
  }, [computer, data, element, source?.type]);

  const setMarkType = usePathMutatorCallback(editor, path, 'markType');

  const shape = useMemo(() => {
    if (shapes.includes(element.markType as Shape)) {
      return element.markType;
    }
    return undefined;
  }, [element.markType]);

  const setSourceVarName = usePathMutatorCallback(
    editor,
    path,
    'sourceVarName'
  );
  const setXColumnName = usePathMutatorCallback(editor, path, 'xColumnName');
  const setYColumnName = usePathMutatorCallback(editor, path, 'yColumnName');
  const setSizeColumnName = usePathMutatorCallback(
    editor,
    path,
    'sizeColumnName'
  );
  const setColorColumnName = usePathMutatorCallback(
    editor,
    path,
    'colorColumnName'
  );
  const setThetaColumnName = usePathMutatorCallback(
    editor,
    path,
    'thetaColumnName'
  );
  const setY2ColumnName = usePathMutatorCallback(editor, path, 'y2ColumnName');
  const setColorScheme = usePathMutatorCallback(editor, path, 'colorScheme');

  const repeatedColumns = useMemo(() => {
    if (element.markType === 'arc') {
      return [element.thetaColumnName];
    }
    return _.uniq([element.y2ColumnName, element.yColumnName])
      .filter((word) => word !== 'None')
      .filter(Boolean);
  }, [element]);

  const plotParams: PlotParams = useMemo(
    () => ({
      sourceVarNameOptions: names.map((name) => name.name),
      sourceExprRefOptions: names.map((name) => name.exprRef),
      columnNameOptions: isComputerTable(sourceType)
        ? sourceType.columnNames
        : [],
      setSourceVarName,
      setMarkType: setMarkType as StringSetter,
      setXColumnName,
      setYColumnName,
      setSizeColumnName,
      setColorColumnName,
      setThetaColumnName,
      setColorScheme,
      setY2ColumnName,
      ...element,
      setShape: setMarkType,
      shape,
    }),
    [
      names,
      sourceType,
      setSourceVarName,
      setMarkType,
      setXColumnName,
      setYColumnName,
      setSizeColumnName,
      setColorColumnName,
      setThetaColumnName,
      setColorScheme,
      setY2ColumnName,
      element,
      shape,
    ]
  );

  // Notebooks with charts that do not have a current color scheme need to be updated or they won't render.
  useEffect(() => {
    const colorScheme = plotParams.colorScheme as string;
    if (colorScheme && !Object.keys(colorSchemes).includes(colorScheme)) {
      plotParams.setColorScheme(Object.keys(colorSchemes)[0]);
    }
  }, [plotParams]);

  if (spec) {
    // config.encoding.color.scheme
    _.update(
      spec,
      'config.encoding.color.scheme',
      (theme: string) => `${theme}_${isDarkMode ? 'dark' : 'light'}`
    );
    // encoding.color.scale.scheme
    _.update(
      spec,
      'encoding.color.scale.scheme',
      (theme: string) => `${theme}_${isDarkMode ? 'dark' : 'light'}`
    );
  }

  return useMemo(
    () => ({ spec, data, plotParams, repeatedColumns }),
    [data, plotParams, repeatedColumns, spec]
  );
};

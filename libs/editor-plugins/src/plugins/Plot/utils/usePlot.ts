import { useNodePath, usePathMutatorCallback } from '@decipad/editor-hooks';
import {
  defaultPlotParams,
  useMyEditorRef,
  type MyNode,
  type PlotElement,
  type PlotParams,
  type StringSetter,
} from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { useResolved } from '@decipad/react-utils';
import {
  getExprRef,
  isTable as isComputerTable,
  type AutocompleteName,
  type RemoteComputer,
  type SerializedType,
} from '@decipad/remote-computer';
import uniq from 'lodash.uniq';
import { useMemo } from 'react';
import { resultToPlotResultData } from './plotUtils';
import type { PlotData } from './plotUtils.interface';

type UsePlotReturn = {
  data?: PlotData;
  plotParams: PlotParams;
  repeatedColumns: string[];
};

type AutocompleteNameWithExpRef = AutocompleteName & {
  exprRef: string;
};

const autocompleteNameToExprRef = (
  computer: RemoteComputer,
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
  const editor = useMyEditorRef();
  const computer = useComputer();
  const path = useNodePath(element);

  const tableNames = computer.getNamesDefined$.useWithSelectorDebounced(
    500,
    (n) =>
      n
        .filter(isTable)
        .map((table) => autocompleteNameToExprRef(computer, table))
  );

  const source = computer.getVarResult$.use(element.sourceVarName)?.result;
  const sourceType: SerializedType | undefined = source?.type;

  const data = useResolved<PlotData | undefined>(
    useMemo(() => resultToPlotResultData(source, element), [element, source])
  );

  const setMarkType = usePathMutatorCallback(
    editor,
    path,
    'markType' as keyof MyNode,
    'usePlot'
  );

  const shape = useMemo(() => {
    if (shapes.includes(element.markType as Shape)) {
      return element.markType;
    }
    return undefined;
  }, [element.markType]);

  const setSourceVarName = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'sourceVarName',
    'usePlot'
  );
  const setXColumnName = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'xColumnName',
    'usePlot'
  );
  const setYColumnName = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'yColumnName',
    'usePlot'
  );
  const setSizeColumnName = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'sizeColumnName',
    'usePlot'
  );
  const setY2ColumnName = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'y2ColumnName',
    'usePlot'
  );
  const setLabelColumnName = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'labelColumnName',
    'usePlot'
  );
  const setOrientation = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'orientation',
    'usePlot'
  );
  const setBarVariant = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'barVariant',
    'usePlot'
  );
  const setLineVariant = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'lineVariant',
    'usePlot'
  );
  const setArcVariant = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'arcVariant',
    'usePlot'
  );
  const setGrid = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'grid',
    'usePlot'
  );
  const setShowDataLabel = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'showDataLabel',
    'usePlot'
  );
  const setStartFromZero = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'startFromZero',
    'usePlot'
  );
  const setOtherYColumnNames = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'otherColumnNames',
    'usePlot'
  );
  const setColorScheme = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'colorScheme',
    'usePlot'
  );

  const repeatedColumns = useMemo((): string[] => {
    return uniq([element.y2ColumnName, element.yColumnName])
      .filter((word) => word !== 'None')
      .filter(Boolean) as string[];
  }, [element]);

  const mergedElement = useMemo(
    () => ({ ...defaultPlotParams, ...element }),
    [element]
  );

  const plotParams: PlotParams = useMemo(
    () => ({
      sourceVarNameOptions: tableNames.map((name) => name.name),
      sourceExprRefOptions: tableNames.map((name) => name.exprRef),
      columnNameOptions: isComputerTable(sourceType)
        ? sourceType.columnNames
        : [],
      columnTypeOptions: isComputerTable(sourceType)
        ? sourceType.columnTypes
        : [],
      setSourceVarName,
      setMarkType: setMarkType as StringSetter,
      setXColumnName,
      setYColumnName,
      setSizeColumnName,
      setColorScheme,
      setY2ColumnName,
      setOtherYColumnNames,
      setOrientation,
      setStartFromZero,
      setGrid,
      setLineVariant,
      setShowDataLabel,
      setArcVariant,
      setBarVariant,
      setLabelColumnName,
      ...mergedElement,
      setShape: setMarkType,
      shape,
    }),
    [
      tableNames,
      sourceType,
      setSourceVarName,
      setMarkType,
      setXColumnName,
      setYColumnName,
      setSizeColumnName,
      setColorScheme,
      setY2ColumnName,
      setOtherYColumnNames,
      setOrientation,
      setStartFromZero,
      setGrid,
      setLineVariant,
      setShowDataLabel,
      setArcVariant,
      setBarVariant,
      setLabelColumnName,
      mergedElement,
      shape,
    ]
  );

  return useMemo(
    () => ({ data, plotParams, repeatedColumns }),
    [data, plotParams, repeatedColumns]
  );
};

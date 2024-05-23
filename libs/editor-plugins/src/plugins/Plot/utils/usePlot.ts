import { useNodePath, usePathMutatorCallback } from '@decipad/editor-hooks';
import {
  useMyEditorRef,
  type MyNode,
  type PlotElement,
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
import { colorSchemes } from '@decipad/ui';
import uniq from 'lodash.uniq';
import { useEffect, useMemo } from 'react';
import { resultToPlotResultData } from './plotUtils';
import type { PlotData } from './plotUtils.interface';

type StringSetter = (value: string) => void;

type Orientation = 'vertical' | 'horizontal';
type BarVariant = 'grouped' | 'stacked' | 'stacked100';
type LineVariant = 'simple' | 'area' | 'area100';

export type PlotParams = Omit<PlotElement, 'children' | 'id' | 'type'> & {
  readonly sourceVarNameOptions: string[];
  readonly sourceExprRefOptions: string[];
  readonly columnNameOptions: string[];
  readonly setSourceVarName: StringSetter;
  readonly setMarkType: StringSetter;
  readonly setXColumnName: StringSetter;
  readonly setYColumnName: StringSetter;
  readonly setSizeColumnName: StringSetter;
  readonly setColorColumnName: StringSetter;
  readonly setThetaColumnName: StringSetter;
  readonly setColorScheme: StringSetter;
  readonly setY2ColumnName: StringSetter;
  readonly setOtherYColumnNames: (columnNames: string[]) => void;
  readonly orientation: Orientation;
  readonly setOrientation: (orientation: Orientation) => void;
  readonly barVariant: BarVariant;
  readonly setBarVariant: (variant: BarVariant) => void;
  readonly lineVariant: LineVariant;
  readonly setLineVariant: (variant: LineVariant) => void;
  readonly grid: boolean;
  readonly setGrid: (grid: boolean) => void;
  readonly startFromZero: boolean;
  readonly setStartFromZero: (grid: boolean) => void;
  readonly labelColumnName?: string;
  readonly setLabelColumnName: StringSetter;
};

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
const defaultValues: Partial<PlotParams> = {
  barVariant: 'grouped' as BarVariant,
  lineVariant: 'simple' as LineVariant,
  orientation: 'horizontal' as Orientation,
  grid: true,
  startFromZero: true,
};
export type Shape = typeof shapes[number];

export const usePlot = (element: PlotElement): UsePlotReturn | undefined => {
  const editor = useMyEditorRef();
  const computer = useComputer();
  const path = useNodePath(element);

  const names = computer.getNamesDefined$.useWithSelectorDebounced(500, (n) =>
    n.filter(isTable).map((table) => autocompleteNameToExprRef(computer, table))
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
  const setColorColumnName = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'colorColumnName',
    'usePlot'
  );
  const setThetaColumnName = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'thetaColumnName',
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
  const setGrid = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'grid',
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
    if (element.markType === 'arc') {
      return [element.thetaColumnName ?? ''];
    }
    return uniq([element.y2ColumnName, element.yColumnName])
      .filter((word) => word !== 'None')
      .filter(Boolean) as string[];
  }, [element]);

  const mergedElement = useMemo(
    () => ({ ...defaultValues, ...element }),
    [element]
  );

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
      setOtherYColumnNames,
      setOrientation,
      setStartFromZero,
      setGrid,
      setLineVariant,
      setBarVariant,
      setLabelColumnName,
      ...mergedElement,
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
      setLineVariant,
      setBarVariant,
      setSizeColumnName,
      setColorColumnName,
      setThetaColumnName,
      setColorScheme,
      setY2ColumnName,
      setOtherYColumnNames,
      setOrientation,
      setStartFromZero,
      setLabelColumnName,
      setGrid,
      mergedElement,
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

  return useMemo(
    () => ({ data, plotParams, repeatedColumns }),
    [data, plotParams, repeatedColumns]
  );
};

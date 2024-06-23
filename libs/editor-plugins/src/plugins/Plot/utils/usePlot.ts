import type { Computer } from '@decipad/computer-interfaces';
import {
  useComputer,
  useNodePath,
  usePathMutatorCallback,
} from '@decipad/editor-hooks';
import {
  defaultPlotParams,
  markTypesThatCanFlip,
  useMyEditorRef,
  type MyNode,
  type PlotElement,
  type PlotParams,
} from '@decipad/editor-types';
import { useResolved } from '@decipad/react-utils';
import {
  getExprRef,
  isTable as isComputerTable,
  type AutocompleteName,
  type SerializedType,
} from '@decipad/remote-computer';
import { useToast } from '@decipad/toast';
import { useMemo } from 'react';
import { resultToPlotResultData } from './plotUtils';
import type { PlotData } from './plotUtils.interface';
import { transposeTable } from './transposeTable'; // Ensure this import is correct

type UsePlotReturn = {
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
  !name.name.includes('.') && isComputerTable(name.type);

function isNumber(type: SerializedType) {
  return type.kind === 'number';
}

function isBoolean(type: SerializedType) {
  return type.kind === 'boolean';
}

function isString(type: SerializedType) {
  return type.kind === 'string';
}

function isDate(type: SerializedType) {
  return type.kind === 'date';
}

const validTypes = [isNumber, isBoolean, isString, isDate];

function isValidType(type: SerializedType) {
  return validTypes.some((guard) => guard(type));
}

export const usePlot = (element: PlotElement): UsePlotReturn | undefined => {
  const editor = useMyEditorRef();
  const computer = useComputer();
  const path = useNodePath(element);
  const toast = useToast();

  const setMarkType = usePathMutatorCallback(
    editor,
    path,
    'markType' as keyof MyNode,
    'usePlot'
  );

  const setSourceVarName = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'sourceVarName',
    'usePlot'
  );
  const setXAxisLabel = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'xAxisLabel',
    'usePlot'
  );
  const setYAxisLabel = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'yAxisLabel',
    'usePlot'
  );
  const setXColumnName = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'xColumnName',
    'usePlot'
  );
  const setSizeColumnName = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'sizeColumnName',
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
  const setMirrorYAxis = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'mirrorYAxis',
    'usePlot'
  );

  const setFlipTable = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'flipTable',
    'usePlot'
  );

  const setGroupByX = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'groupByX',
    'usePlot'
  );
  const setYColumnNames = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'yColumnNames',
    'usePlot'
  );
  const setYColumnChartTypes = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'yColumnChartTypes',
    'usePlot'
  );
  const setColorScheme = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'colorScheme',
    'usePlot'
  );

  const tableNames = computer.getNamesDefined$.useWithSelectorDebounced(
    500,
    (n) =>
      n
        .filter(isTable)
        .map((table) => autocompleteNameToExprRef(computer, table))
  );

  const source = computer.getVarResult$.use(
    element.sourceVarName ?? ''
  )?.result;

  const sourceType: SerializedType | undefined = source?.type;

  const data = useResolved<PlotData | undefined>(
    useMemo(() => resultToPlotResultData(source, element), [element, source])
  );

  const mergedElement = useMemo(
    () => ({ ...defaultPlotParams, ...element }),
    [element]
  );

  const allNameOptions = useMemo(() => {
    return isComputerTable(sourceType) ? sourceType.columnNames : [];
  }, [sourceType]);

  const allTypeOptions = useMemo(() => {
    return isComputerTable(sourceType) ? sourceType.columnTypes : [];
  }, [sourceType]);

  const { columnNameOptions, columnTypeOptions } = useMemo(() => {
    const fColumnNameOptions = [];
    const fColumnTypeOptions = [];
    for (let i = 0; i < allTypeOptions.length; i++) {
      if (isValidType(allTypeOptions[i])) {
        fColumnNameOptions.push(allNameOptions[i]);
        fColumnTypeOptions.push(allTypeOptions[i]);
      }
    }
    return {
      columnTypeOptions: fColumnTypeOptions,
      columnNameOptions: fColumnNameOptions,
    };
  }, [allNameOptions, allTypeOptions]);

  let finalData = data;
  let finalColumnNames = columnNameOptions;
  let finalColumnTypes = columnTypeOptions;

  if (
    element.flipTable &&
    markTypesThatCanFlip.includes(element.markType) &&
    data?.table
  ) {
    const flipResult = transposeTable(data.table);
    if (flipResult.ok) {
      finalData = { ...data, table: flipResult.data };
      finalColumnNames = flipResult.columnNames;
      finalColumnTypes = flipResult.columnTypes;
    } else {
      toast.error(flipResult.reason);
    }
  }

  const plotParams: PlotParams = useMemo(
    () => ({
      sourceVarNameOptions: tableNames.map((name) => name.name),
      sourceExprRefOptions: tableNames.map((name) => name.exprRef),
      columnNameOptions: finalColumnNames,
      columnTypeOptions: finalColumnTypes,
      setSourceVarName,
      setMarkType: setMarkType as (value: string) => void,
      setXColumnName,
      setSizeColumnName,
      setColorScheme,
      setYColumnNames,
      setYColumnChartTypes,
      setOrientation,
      setXAxisLabel,
      setYAxisLabel,
      setStartFromZero,
      setGroupByX,
      setMirrorYAxis,
      setFlipTable,
      setGrid,
      setLineVariant,
      setShowDataLabel,
      setArcVariant,
      setBarVariant,
      setLabelColumnName,
      ...mergedElement,
      setShape: setMarkType,
    }),
    [
      tableNames,
      finalColumnNames,
      finalColumnTypes,
      setSourceVarName,
      setFlipTable,
      setMarkType,
      setXColumnName,
      setSizeColumnName,
      setColorScheme,
      setYColumnNames,
      setYColumnChartTypes,
      setMirrorYAxis,
      setOrientation,
      setStartFromZero,
      setGroupByX,
      setXAxisLabel,
      setYAxisLabel,
      setGrid,
      setLineVariant,
      setShowDataLabel,
      setArcVariant,
      setBarVariant,
      setLabelColumnName,
      mergedElement,
    ]
  );

  return useMemo(
    () => ({ data: finalData, plotParams }),
    [finalData, plotParams]
  );
};

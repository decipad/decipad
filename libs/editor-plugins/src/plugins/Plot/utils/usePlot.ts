import {
  AutocompleteName,
  Computer,
  getExprRef,
  SerializedTypes,
} from '@decipad/computer';
import { PlotElement, useTEditorRef } from '@decipad/editor-types';
import { useNodePath, usePathMutatorCallback } from '@decipad/editor-utils';
import { useComputer, useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes } from '@decipad/ui';
import { getDefined } from '@decipad/utils';
import { ResultTable } from 'libs/language/src/interpreter/interpreter-types';
import _ from 'lodash';
import { useCallback, useEffect, useMemo } from 'react';
import { defaultPlotSpec } from './defaultPlotSpec';
import { normalizePlotSpec } from './normalizePlotSpec';
import {
  enhanceSpecFromWideData,
  resultToPlotResultData,
  specFromType,
} from './plotUtils';
import type { DataColumnData, PlotData, PlotSpec } from './plotUtils.interface';

type StringSetter = (value: string) => void;

export type PlotParams = Omit<PlotElement, 'children' | 'id' | 'type'> & {
  sourceVarNameOptions: string[];
  sourceExprRefOptions: string[];
  columnNameOptions: DataColumnData[];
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
  !name.name.includes('.') && name.type.kind === 'table';

const shapes = ['point', 'circle', 'square', 'tick'] as const;

export type Shape = typeof shapes[number];

export const usePlot = (element: PlotElement): UsePlotReturn => {
  const [isDarkMode] = useThemeFromStore();
  const editor = useTEditorRef();
  const computer = useComputer();
  const path = useNodePath(element);

  const names = computer.getNamesDefined$.useWithSelector((n) =>
    n.filter(isTable).map((table) => autocompleteNameToExprRef(computer, table))
  );

  const source = computer.getVarResult$.use(element.sourceVarName)?.result;

  const allColumns: DataColumnData[] = useMemo(() => {
    if (source?.type.kind === 'table') {
      const tableValue = source?.value as ResultTable;
      const columnByIndexes = computer.getAllColumnsIndexedBy$.get(
        source?.type.indexName || ''
      );

      if (columnByIndexes.length === 0) {
        return source.type.columnNames.map((columnName, index) => {
          return {
            id: undefined,
            name: columnName,
            type: (source.type as SerializedTypes.Table).columnTypes[index],
            value: tableValue[index],
          };
        });
      }

      return columnByIndexes.map((column, index) => {
        return {
          id: column.id,
          name: undefined,
          type: (source.type as SerializedTypes.Table).columnTypes[index],
          value: tableValue[index],
        };
      });
    }
    return [];
  }, [source, computer]);

  const mappedColumns: DataColumnData[] = useMemo(() => {
    const tableValue = source?.value as ResultTable;
    if (allColumns.every((column: DataColumnData) => !!column.id)) {
      return allColumns.map((column): DataColumnData => {
        const columnId = getDefined(column.id);
        const columnName =
          (
            computer.getSymbolOrTableDotColumn$.get(
              element.sourceVarName,
              columnId
            ) || ''
          ).split('.')[1] || '';

        return {
          id: columnId || columnName,
          name: columnName,
          type: column.type,
          value: column.value,
        };
      });
    }

    if (source?.type.kind === 'table') {
      return source.type.columnNames.map((column, index) => {
        return {
          id: column,
          name: column,
          type: (source.type as SerializedTypes.Table).columnTypes[index],
          value: tableValue[index],
        };
      });
    }

    return [];
  }, [allColumns, computer, element, source]);

  let spec = normalizePlotSpec(
    defaultPlotSpec(
      computer,
      source?.type,
      specFromType(computer, source?.type, element, mappedColumns)
    )
  );

  const data = resultToPlotResultData(source, element, mappedColumns);

  spec = spec && data && enhanceSpecFromWideData(spec, data);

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
    return (
      _.uniq([element.y2ColumnName, element.yColumnName])
        .filter((word) => word !== 'None')
        .filter(Boolean)
        /* y2ColumnName and yColumnName are just ids but we need to pass the real names to chart config
         * however, if the user deletes a column, we need to filter it out
         */
        .reduce((acc: string[], col) => {
          const elem = mappedColumns.find((mc) => mc.id === col);

          return elem ? [elem.name || '', ...acc] : acc;
        }, [])
    );
  }, [element, mappedColumns]);

  const updateSourceVarName = useCallback(
    (newSourceVarName: string) => {
      setSourceVarName(newSourceVarName);
      setColorColumnName(undefined);
      setThetaColumnName(undefined);
      setY2ColumnName(undefined);
      setYColumnName(undefined);
      setXColumnName(undefined);
      setSizeColumnName(undefined);
    },
    [
      setColorColumnName,
      setSizeColumnName,
      setSourceVarName,
      setThetaColumnName,
      setXColumnName,
      setY2ColumnName,
      setYColumnName,
    ]
  );

  const plotParams: PlotParams = useMemo(
    () => ({
      sourceVarNameOptions: names.map((name) => name.name),
      sourceExprRefOptions: names.map((name) => name.exprRef),
      columnNameOptions: mappedColumns,
      setSourceVarName: updateSourceVarName,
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
      mappedColumns,
      updateSourceVarName,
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

  return { spec, data, plotParams, repeatedColumns };
};

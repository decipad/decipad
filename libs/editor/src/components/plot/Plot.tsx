import { useResults } from '@decipad/react-contexts';
import { organisms, PlotResultProps } from '@decipad/ui';
import { useCallback, useState } from 'react';
import { Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { useEditorState } from '@udecode/plate';
import { Result, SerializedType, OneResult } from '@decipad/language';
import { ELEMENT_PLOT } from '@decipad/editor-types';
import Fraction from '@decipad/fraction';
import { PlateComponent } from '../../types';

interface DisplayProps {
  sourceVarName: string;
  xColumnName: string;
  yColumnName: string;
}

function encodingTypeForColumnType(
  type: SerializedType
): 'quantitative' | 'temporal' | 'ordinal' | 'nominal' {
  switch (type.kind) {
    case 'date':
      return 'temporal';
    case 'string':
      return 'nominal';
    default:
      return 'quantitative';
  }
}

function specFromType(
  type: undefined | SerializedType,
  displayProps: DisplayProps
): undefined | PlotResultProps['spec'] {
  if (
    !type ||
    type.kind !== 'table' ||
    !displayProps.xColumnName ||
    !displayProps.yColumnName
  ) {
    return;
  }
  const columnNames = [displayProps.xColumnName, displayProps.yColumnName];

  const columnIndexes = columnNames.map((name) =>
    type.columnNames.indexOf(name)
  );
  if (columnIndexes.some((index) => index < 0)) {
    return;
  }
  const [x, y] = columnIndexes.map((index) => type.columnTypes[index]);

  return {
    $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
    mark: { type: 'point', tooltip: true },
    data: { name: 'table' },
    width: 767,
    encoding: {
      x: {
        field: displayProps.xColumnName,
        type: encodingTypeForColumnType(x),
      },
      y: {
        field: displayProps.yColumnName,
        type: encodingTypeForColumnType(y),
      },
      size: {
        field: displayProps.yColumnName,
        type: encodingTypeForColumnType(y),
      },
    },
  };
}

type AllowedPlotValue = string | boolean | number | Date;

function toPlotColumn(
  type: SerializedType,
  column: Array<OneResult>
): Array<AllowedPlotValue> {
  if (!column.length) {
    return column as Array<AllowedPlotValue>;
  }
  if (type.kind === 'number') {
    return (column as Array<Fraction>).map((f) => f.valueOf());
  }
  if (type.kind === 'date') {
    return (column as Array<bigint>).map((d) => new Date(Number(d)));
  }
  return column as Array<AllowedPlotValue>;
}

function makeWide(
  table: Record<string, Array<AllowedPlotValue>>
): Array<Record<string, AllowedPlotValue>> {
  const rows: Array<Array<[string, AllowedPlotValue]>> = [];
  let first = true;
  for (const [key, values] of Object.entries(table)) {
    if (!values) {
      continue;
    }
    // eslint-disable-next-line no-loop-func
    values.forEach((value, index) => {
      if (first) {
        rows.push([[key, value]]);
      } else {
        const row = rows[index];
        row.push([key, value]);
      }
    });
    first = false;
  }
  return rows.map((row) => Object.fromEntries(row));
}

function resultToPlotResultData(
  result: undefined | Result<'table'>,
  displayProps: DisplayProps
): undefined | PlotResultProps['data'] {
  if (!result || result.type.kind !== 'table') {
    return;
  }
  const relevantColumnNames = [
    displayProps.xColumnName,
    displayProps.yColumnName,
  ];
  const columns: Array<[SerializedType, OneResult[]]> = relevantColumnNames.map(
    (columnName): [SerializedType, OneResult[]] => {
      const index = result.type.columnNames.indexOf(columnName);
      return [result.type.columnTypes[index], result.value[index]];
    }
  );
  const returnValue: Record<string, Array<AllowedPlotValue>> = {};
  relevantColumnNames.forEach((columnName, index) => {
    const [type, values] = columns[index];

    returnValue[columnName] = toPlotColumn(type, values);
  });
  return { table: makeWide(returnValue) };
}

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

  const editor = useEditorState();

  const { blockResults } = useResults();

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

  const identifiedResult = blockResults[element.id];
  const result = identifiedResult?.results[0];
  const display = {
    sourceVarName: element.sourceVarName,
    xColumnName: element.xColumnName,
    yColumnName: element.yColumnName,
  };
  const spec = specFromType(result?.type, display);
  const plotResult: PlotResultProps = {
    spec,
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

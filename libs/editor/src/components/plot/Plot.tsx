import { useResults } from '@decipad/react-contexts';
import { organisms, PlotResultProps } from '@decipad/ui';
import { useCallback } from 'react';
import { Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { useEditorState } from '@udecode/plate';
import { css } from '@emotion/react';
import { Result, SerializedType } from '@decipad/language';
import { ELEMENT_PLOT } from '@decipad/editor-types';
import { PlateComponent } from '../../types';
import { useComputer } from '../../contexts/Computer';

const errorStyles = css({
  color: '#f55',
});

interface DisplayProps {
  sourceVarName: string;
  xColumnName: string;
  yColumnName: string;
}

function specFromType(
  type: SerializedType,
  displayProps: DisplayProps
): null | PlotResultProps['spec'] {
  if (type.kind !== 'table') {
    return null;
  }
  return {
    $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
    mark: 'tick',
    data: { values: {} },
    encoding: {
      x: { field: displayProps.xColumnName, type: 'quantitative' },
      y: { field: displayProps.yColumnName, type: 'quantitative' },
    },
  };
}

function resultToPlotResultData(
  result: Result<'table'>,
  displayProps: DisplayProps
): PlotResultProps['data'] {
  if (result.type.kind !== 'table') {
    return {};
  }
  const relevantColumnNames = [
    displayProps.xColumnName,
    displayProps.yColumnName,
  ];
  const table = result.value;
  const columns = relevantColumnNames.map((columnName) => {
    const index = result.type.columnNames.indexOf(columnName);
    if (index < 0) {
      return [];
    }
    return table[index];
  });
  const returnValue: Record<string, Result<'table'>['value'][0]> = {};
  relevantColumnNames.forEach((columnName, index) => {
    returnValue[columnName] = columns[index];
  });
  return returnValue;
}

export const PlotBlock: PlateComponent = ({ attributes, element }) => {
  if (!element || element.type !== ELEMENT_PLOT) {
    throw new Error('PlotBlock is meant to render plot elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('PlotBlock is not a leaf');
  }

  const editor = useEditorState();

  const { blockResults } = useResults();
  const computer = useComputer();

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

  const statement = computer.getStatement(element.id, 0);
  const identifiedResult = blockResults[element.id];
  if (!statement || !identifiedResult || identifiedResult.results.length < 1) {
    return null;
  }
  if (identifiedResult.error) {
    return <span css={errorStyles}>{identifiedResult.error.message}</span>;
  }
  const result = identifiedResult.results[0];
  const display = {
    sourceVarName: element.sourceVarName,
    xColumnName: element.xColumnName,
    yColumnName: element.yColumnName,
  };
  const spec = specFromType(result.type, display);
  if (!spec) {
    return null;
  }
  const plotResult: PlotResultProps = {
    spec,
    data: resultToPlotResultData(result as Result<'table'>, display),
  };

  return (
    <div {...attributes}>
      <organisms.PlotBlock
        readOnly={false} // TODO: get this from somewhere
        sourceVarName={element.sourceVarName}
        setSourceVarName={setSourceVarName}
        xColumnName={element.xColumnName}
        setXColumnName={setXColumnName}
        yColumnName={element.yColumnName}
        setYColumnName={setYColumnName}
        result={plotResult}
      />
    </div>
  );
};

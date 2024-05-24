import { noop } from '@decipad/utils';
import { FC, useMemo } from 'react';
import { CellInput } from '../CellInput/CellInput';
import { PlotParams } from '../PlotParams/PlotParams';
import { PlotResult } from '../PlotResult/PlotResult';
import {
  cellInputStyles,
  emptyChartStyles,
  plotBlockStyles,
  plotStyles,
  plotTitleStyles,
  positionRelative,
} from './styles';
import { PlotBlockProps } from './types';

const ChartWarning = ({ noAxis }: { noAxis?: boolean }) => {
  return (
    <div css={emptyChartStyles}>
      <span>
        {noAxis
          ? 'Add more columns and data to the source table'
          : 'Configure this chart'}
      </span>
    </div>
  );
};

export const PlotBlock = ({
  readOnly = false,
  plotParams,
  result,
  title,
  onTitleChange = noop,
  chartUuid,
}: PlotBlockProps): ReturnType<FC> => {
  const caption = useMemo(() => title || '', [title]);
  const canRenderChart =
    plotParams.sourceVarName &&
    result &&
    !!plotParams.xColumnName &&
    !!plotParams.yColumnName;
  return (
    <section
      data-testid="chart-styles"
      aria-label="column-content"
      className={'block-p'}
      css={plotBlockStyles}
      contentEditable={false}
    >
      <div css={positionRelative}>
        {!readOnly && (
          <div css={plotTitleStyles}>
            <PlotParams {...plotParams} />
          </div>
        )}
        {canRenderChart && (
          <output css={plotStyles} id={chartUuid}>
            <PlotResult {...result} />
          </output>
        )}
      </div>

      {!canRenderChart && (
        <ChartWarning
          noAxis={!!plotParams.xColumnName || !!plotParams.yColumnName}
        />
      )}

      <div css={cellInputStyles}>
        {(readOnly && caption === '') || !canRenderChart ? undefined : (
          <CellInput
            value={caption}
            readOnly={readOnly}
            onChange={onTitleChange}
            placeholder="Add a caption to this chart"
          />
        )}
      </div>
    </section>
  );
};

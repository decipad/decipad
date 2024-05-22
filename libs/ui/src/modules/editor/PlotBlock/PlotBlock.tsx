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
import { ChartWarningProps, PlotBlockProps } from './types';

const ChartWarning: FC<ChartWarningProps> = ({ hasOptions }) => {
  return (
    <div css={emptyChartStyles}>
      {hasOptions ? (
        <span>Please select a table to base this chart on.</span>
      ) : (
        <span>
          It seems you don't have any tables to base this chart on. Create some
          tables and try again.
        </span>
      )}
    </div>
  );
};

export const PlotBlock = ({
  readOnly = false,
  plotParams,
  result,
  title,
  onTitleChange = noop,
}: PlotBlockProps): ReturnType<FC> => {
  const caption = useMemo(() => title || '', [title]);
  const hasOptions = plotParams.sourceVarNameOptions.length > 0;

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
        {result && (
          <output css={plotStyles}>
            <PlotResult {...result} />
          </output>
        )}
      </div>

      {(!plotParams.sourceVarName || !result) && (
        <ChartWarning hasOptions={hasOptions} />
      )}

      <div css={cellInputStyles}>
        {(readOnly && caption === '') ||
        !plotParams.sourceVarName ? undefined : (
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

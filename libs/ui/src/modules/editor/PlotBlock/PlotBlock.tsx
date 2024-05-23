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

const ChartWarning = () => {
  return (
    <div css={emptyChartStyles}>
      <span>Configure this chart</span>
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

      {(!plotParams.sourceVarName || !result) && <ChartWarning />}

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

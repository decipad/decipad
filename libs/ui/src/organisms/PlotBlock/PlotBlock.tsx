import { FC } from 'react';
import { css } from '@emotion/react';
import { code, cssVar, grey200 } from '../../primitives';
import { ErrorMessage } from '../../atoms';
import { PlotParams, IPlotParams } from '../PlotParams/PlotParams';
import { PlotResult, IPlotResult } from '../PlotResult/PlotResult';

export type { IPlotParams, IPlotResult };

const plotBlockStyles = css(code, {
  border: `1px solid ${grey200.rgb}`,
  borderRadius: '12px',
  overflow: 'hidden',
  margin: '16px 0',
});

const plotStyles = css({
  backgroundColor: cssVar('highlightColor'),
  display: 'grid',
  padding: '8px',
});

export interface PlotBlockProps {
  readOnly: boolean;
  errorMessage?: string;
  plotParams: IPlotParams;
  result: IPlotResult;
}

export const PlotBlock = ({
  readOnly,
  errorMessage,
  plotParams,
  result,
}: PlotBlockProps): ReturnType<FC> => {
  return (
    <div>
      <section css={plotBlockStyles}>
        {!readOnly && <PlotParams {...plotParams} />}
        {errorMessage && <ErrorMessage message={errorMessage} />}
        {result && (
          <output css={plotStyles} contentEditable={false}>
            <PlotResult {...result} />
          </output>
        )}
      </section>
    </div>
  );
};

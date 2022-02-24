import { FC } from 'react';
import { css } from '@emotion/react';
import type { ComponentProps } from 'react';
import { code, cssVar, grey200 } from '../../primitives';
import { ErrorMessage } from '../../atoms';
import { PlotParams } from '../PlotParams/PlotParams';
import { PlotResult } from '../PlotResult/PlotResult';

const plotBlockStyles = css(code, {
  border: `1px solid ${grey200.rgb}`,
  borderRadius: '12px',
  overflow: 'hidden',
  margin: '16px 0',
  marginBottom: '0px',
});

const plotStyles = css({
  backgroundColor: cssVar('highlightColor'),
  display: 'grid',
  padding: '8px',
  paddingBottom: '4px',
});

interface PlotBlockProps {
  readOnly: boolean;
  errorMessage?: string;
  plotParams: ComponentProps<typeof PlotParams>;
  result: ComponentProps<typeof PlotResult>;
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
          <output css={plotStyles}>
            <PlotResult {...result} />
          </output>
        )}
      </section>
    </div>
  );
};

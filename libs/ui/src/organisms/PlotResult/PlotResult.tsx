import { css } from '@emotion/react';
import { FC } from 'react';
import { useResizeDetector } from 'react-resize-detector';
import { VegaLite } from 'react-vega';
import { VegaProps } from 'react-vega/lib/Vega';

const GOLDEN_RATIO = 1.618;
const SUBTRACT_MARGIN = 230;

interface PlotResultProps {
  spec?: NonNullable<VegaProps['spec']>;
  data?: NonNullable<VegaProps['data']>;
  onError: VegaProps['onError'];
}

const containerStyles = css({
  maxWidth: '100%',
  overflow: 'scroll',
});

export const PlotResult = ({
  spec,
  data,
  onError,
}: PlotResultProps): ReturnType<FC> => {
  const size = useResizeDetector({
    handleHeight: false,
  });
  if (!spec || !data) {
    return null;
  }
  // TODO: why this constant?
  const width = (size.width || 600) - SUBTRACT_MARGIN;
  const height = Math.round(width / GOLDEN_RATIO);
  return (
    <div ref={size.ref} css={containerStyles}>
      <VegaLite
        spec={spec}
        data={data}
        width={width}
        height={height}
        onError={onError}
        actions={false}
      />
    </div>
  );
};

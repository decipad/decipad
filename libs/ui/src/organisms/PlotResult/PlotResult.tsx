import { FC } from 'react';
import { VegaLite } from 'react-vega';
import { VegaProps } from 'react-vega/lib/Vega';
import { useResizeDetector } from 'react-resize-detector';
import { css } from '@emotion/react';

const GOLDEN_RATIO = 1.618;
const SUBTRACT_MARGIN = 230;

interface PlotResultProps {
  spec?: NonNullable<VegaProps['spec']>;
  data?: NonNullable<VegaProps['data']>;
  onError: VegaProps['onError'];
  onNewView: VegaProps['onNewView'];
}

const containerStyles = css({
  maxWidth: '100%',
  overflow: 'scroll',
});

export const PlotResult = ({
  spec,
  data,
  onError,
  onNewView,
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
        onNewView={onNewView}
        actions={false}
      />
    </div>
  );
};

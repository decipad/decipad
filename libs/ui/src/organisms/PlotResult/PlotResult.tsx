import { FC } from 'react';
import { VegaLite } from 'react-vega';
import { VegaProps } from 'react-vega/lib/Vega';

interface PlotResultProps {
  spec?: NonNullable<VegaProps['spec']>;
  data?: NonNullable<VegaProps['data']>;
  onError: VegaProps['onError'];
  onNewView: VegaProps['onNewView'];
}

export const PlotResult = ({
  spec,
  data,
  onError,
  onNewView,
}: PlotResultProps): ReturnType<FC> => {
  if (!spec || !data) {
    return null;
  }
  return (
    <VegaLite
      spec={spec}
      data={data}
      onError={onError}
      onNewView={onNewView}
      actions={false}
    />
  );
};

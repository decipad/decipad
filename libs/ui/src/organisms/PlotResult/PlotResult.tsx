import { FC } from 'react';
import { VegaLite } from 'react-vega';
import { VegaProps } from 'react-vega/lib/Vega';

export type IPlotResult = {
  spec?: NonNullable<VegaProps['spec']>;
  data?: NonNullable<VegaProps['data']>;
  onError: VegaProps['onError'];
};

export const PlotResult = ({
  spec,
  data,
  onError,
}: IPlotResult): ReturnType<FC> => {
  if (!spec || !data) {
    return null;
  }
  return <VegaLite spec={spec} data={data} onError={onError} actions={false} />;
};

import { FC } from 'react';
import { VegaLite } from 'react-vega';
import { VegaProps } from 'react-vega/lib/Vega';

export type PlotResultProps = {
  spec: VegaProps['spec'] | undefined;
  data: VegaProps['data'] | undefined;
  onError: VegaProps['onError'];
};

export const PlotResult = ({
  spec,
  data,
  onError,
}: PlotResultProps): ReturnType<FC> => {
  if (!spec || !data) {
    return null;
  }
  return <VegaLite spec={spec} data={data} onError={onError} actions={false} />;
};

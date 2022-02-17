import { FC } from 'react';
import { VegaLite } from 'react-vega';
import { VegaProps } from 'react-vega/lib/Vega';

export type PlotResultProps = VegaProps;

export const PlotResult = (props: PlotResultProps): ReturnType<FC> => {
  return <VegaLite {...props} />;
};

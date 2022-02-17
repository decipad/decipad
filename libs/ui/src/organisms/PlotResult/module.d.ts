import { FC } from 'react';
import VegaLite from 'vega-lite';

interface VegaLiteProps {
  spec: VegaLite.TopLevelSpec;
  data: VegaLiteData;
}

declare module 'react-vega-lite' {
  export default function (props: VegaLiteProps): ReturnType<FC>;
}

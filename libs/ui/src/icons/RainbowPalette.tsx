/* eslint decipad/css-prop-named-variable: 0 */
import type { SVGProps } from 'react';
import { colorSwatches } from '../utils';
import { FourColorPalette } from './FourColorPalette';

export const RainbowPalette = (props: SVGProps<SVGSVGElement>) => {
  return (
    <FourColorPalette
      title="RainbowPalette"
      colors={[
        colorSwatches.Rose.vivid.hex,
        colorSwatches.Sun.vivid.hex,
        colorSwatches.Sulu.vivid.hex,
        colorSwatches.Malibu.vivid.hex,
      ]}
      {...props}
    />
  );
};

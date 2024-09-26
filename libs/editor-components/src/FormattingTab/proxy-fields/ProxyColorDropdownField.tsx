import { ProxyDropdownField } from './ProxyDropdownField';
import { colorSwatches } from '@decipad/ui';
import { MultipleNodeProxyProperty, withDefault } from '../proxy';
import { ProxyFieldProps } from './types';
import { Palette } from 'libs/ui/src/icons';

type ColorSwatch = keyof typeof colorSwatches;

const colorNames: Record<ColorSwatch, string> = {
  Catskill: 'Gray',
  Sulu: 'Green',
  Sun: 'Yellow',
  Grapefruit: 'Orange',
  Rose: 'Red',
  Perfume: 'Purple',
  Malibu: 'Blue',
};

const paletteIcon = (color: ColorSwatch) => (
  <Palette css={{ height: '8px' }} color={colorSwatches[color].vivid.hex} />
);

export const ProxyColorDropdownField = ({
  editor,
  label,
  property,
  onChange,
  defaultColor = 'Catskill',
}: ProxyFieldProps<string | undefined> & {
  defaultColor?: ColorSwatch;
}) => {
  const propertyWithDefault = withDefault(
    property,
    defaultColor
  ) as MultipleNodeProxyProperty<ColorSwatch>;

  return (
    <ProxyDropdownField<ColorSwatch>
      editor={editor}
      label={label}
      property={propertyWithDefault}
      options={Object.keys(colorSwatches) as ColorSwatch[]}
      labelForValue={(color) => colorNames[color]}
      iconForValue={paletteIcon}
      variesIcon={paletteIcon(defaultColor)}
      squareIcon={false}
      onChange={onChange}
    />
  );
};

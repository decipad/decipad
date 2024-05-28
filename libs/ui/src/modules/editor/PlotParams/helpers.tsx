import { colorSchemes } from 'libs/ui/src/primitives';
import { ChartStyleOption, ColorSchemeUniqueName } from './types';

export const optionsForChartStyle = (
  type: 'bar' | 'line' | 'arc'
): ChartStyleOption[] => {
  return type === 'line'
    ? [
        {
          key: 'simple',
          type,
          label: 'Simple',
        },
        {
          key: 'area',
          type,
          label: 'Area',
        },
        { key: 'area100', type, label: 'Area 100%' },
      ]
    : type === 'arc'
    ? [
        { key: 'simple', type, label: 'Simple' },
        { key: 'donut', type, label: 'Donut' },
      ]
    : [
        { key: 'grouped', type, label: 'Grouped' },
        { key: 'stacked', type, label: 'Stacked' },
        { key: 'stacked100', type, label: 'Stacked 100%' },
      ];
};

export const getColorSchemePrettyName = (uniqueName: ColorSchemeUniqueName) => {
  const cs = colorSchemes[uniqueName];
  // When this function is called we cheat and coerce a string to `ColorSchemeUniqueName` so we
  // have to check whether cs exists even though the type system thinks it definitely should!
  return cs ? `${cs.category} ${cs.name}` : '';
};

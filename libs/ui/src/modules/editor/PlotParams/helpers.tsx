import { noop } from '@decipad/utils';
import { colorSchemes } from 'libs/ui/src/primitives';
import { ComponentProps } from 'react';
import { PlotParams } from './PlotParams';
import { ChartStyleOption, ColorSchemeUniqueName } from './types';

const plotParamProps: Record<string, string> = {};

const setter = (prop: string) => (value: string) => {
  plotParamProps[prop] = value;
};

export const plotParams: ComponentProps<typeof PlotParams> = {
  sourceVarName: 'source var name',
  sourceVarNameOptions: [
    'source var name option 1',
    'source var name option 2',
  ],
  columnNameOptions: ['column name option 1', 'column name option 2'],
  markType: 'line',
  xColumnName: 'x column name',
  yColumnName: 'y column name',
  y2ColumnName: 'y2 column name',
  sizeColumnName: 'size column name',
  colorScheme: 'monochrome_blue',
  setSourceVarName: setter('sourceVarName'),
  setMarkType: setter('markType'),
  setXColumnName: setter('xColumnName'),
  setYColumnName: setter('yColumnName'),
  setY2ColumnName: setter('y2ColumnName'),
  setSizeColumnName: setter('sizeColumnName'),
  setColorScheme: setter('colorScheme'),
  shape: '',
  setShape: noop,
  otherColumnNames: [],
  setOtherYColumnNames: noop,
  columnTypeOptions: [],
  setArcVariant: setter('arcVariant'),
  arcVariant: 'simple',
  orientation: 'vertical',
  setOrientation: noop,
  barVariant: 'grouped',
  setBarVariant: noop,
  lineVariant: 'area',
  setLineVariant: noop,
  grid: true,
  setGrid: noop,
  showDataLabel: false,
  setShowDataLabel: noop,
  startFromZero: true,
  setStartFromZero: noop,
  setLabelColumnName: noop,
};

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

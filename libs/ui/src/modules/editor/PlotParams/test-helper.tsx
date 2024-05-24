import { noop } from '@decipad/utils';
import { ComponentProps } from 'react';
import { PlotParams } from './PlotParams';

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
  colorColumnName: 'color column name',
  thetaColumnName: 'theta column name',
  colorScheme: 'monochrome_blue',
  setSourceVarName: setter('sourceVarName'),
  setMarkType: setter('markType'),
  setXColumnName: setter('xColumnName'),
  setYColumnName: setter('yColumnName'),
  setY2ColumnName: setter('y2ColumnName'),
  setSizeColumnName: setter('sizeColumnName'),
  setColorColumnName: setter('colorColumnName'),
  setThetaColumnName: setter('thetaColumnName'),
  setColorScheme: setter('colorScheme'),
  shape: '',
  setShape: noop,
  otherColumnNames: [],
  setOtherYColumnNames: noop,
  orientation: 'vertical',
  setOrientation: noop,
  barVariant: 'grouped',
  setBarVariant: noop,
  lineVariant: 'area',
  setLineVariant: noop,
  grid: false,
  setGrid: noop,
  startFromZero: false,
  setStartFromZero: noop,
  setLabelColumnName: noop,
};

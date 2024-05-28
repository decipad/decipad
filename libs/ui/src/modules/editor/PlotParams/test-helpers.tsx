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

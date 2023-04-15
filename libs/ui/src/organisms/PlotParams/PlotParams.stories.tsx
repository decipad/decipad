import { Meta, Story } from '@storybook/react';
import { OneResult } from 'libs/language/src/result';
import { ComponentProps } from 'react';
import { PlotParams } from './PlotParams';

const props: Record<string, string> = {};

const setter = (prop: string) => (value: string) => {
  props[prop] = value;
};

export const params: ComponentProps<typeof PlotParams> = {
  sourceVarName: 'source var name',
  sourceVarNameOptions: [
    'source var name option 1',
    'source var name option 2',
  ],
  columnNameOptions: [
    {
      id: 'column1',
      name: 'column name option 1',
      type: {
        kind: 'string',
      },
      value: ['string 1', 'string 2'],
    },
    {
      id: 'column2',
      name: 'column name option 2',
      type: {
        kind: 'number',
        unit: null,
      },
      value: [
        {
          n: 1n,
          d: 2n,
          s: 1n,
          infinite: false,
        } as OneResult,
        {
          n: 4n,
          d: 1n,
          s: 1n,
          infinite: false,
        } as OneResult,
      ],
    },
    {
      id: 'column3',
      name: 'column name option 3',
      type: {
        kind: 'number',
        unit: null,
      },
      value: [
        {
          n: 2n,
          d: 2n,
          s: 1n,
          infinite: false,
        } as OneResult,
        {
          n: 3n,
          d: 1n,
          s: 1n,
          infinite: false,
        } as OneResult,
      ],
    },
  ],
  markType: 'line',
  xColumnName: 'x column name',
  yColumnName: 'y column name',
  y2ColumnName: 'y2 column name',
  sizeColumnName: 'size column name',
  colorColumnName: 'color column name',
  thetaColumnName: 'theta column name',
  colorScheme: 'color scheme',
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
  setShape: setter('shape'),
};

export default {
  title: 'Organisms / Editor / Charts / Params',
  component: PlotParams,
  args: params,
} as Meta;

export const Normal: Story = () => <PlotParams {...params} />;

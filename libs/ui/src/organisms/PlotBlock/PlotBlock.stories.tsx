import { Meta, Story } from '@storybook/react';
import { OneResult } from 'libs/language/src/result';
import { ComponentProps } from 'react';
import { PlotBlock } from './PlotBlock';

const plotParamProps: Record<string, string> = {};

const setter = (prop: string) => (value: string) => {
  plotParamProps[prop] = value;
};

const plotResult: ComponentProps<typeof PlotBlock>['result'] = {
  onError: (err: Error) => {
    throw err;
  },
  spec: {
    $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
    data: { name: 'table' },
    config: {
      encoding: {
        color: {
          scheme: 'monochrome_purple_light',
        },
      },
    },
    encoding: {
      x: { field: 'aa', type: 'nominal' },
      y: { field: 'bb', type: 'quantitative' },
      size: { field: 'bb', type: 'quantitative' },
      color: { field: 'aa', type: 'nominal' },
    },
    mark: { type: 'circle', tooltip: true },
  },
  data: {
    table: [
      { aa: 'label 1', bb: 2 },
      { aa: 'label 2', bb: 20 },
      { aa: 'label 3', bb: 26 },
      { aa: 'label 4', bb: 17 },
    ],
  },
};

const props: ComponentProps<typeof PlotBlock> = {
  title: 'Plot',
  readOnly: false,
  errorMessage: '',
  plotParams: {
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
  },
  result: plotResult,
};

export default {
  title: 'Organisms / Editor / Charts / Block',
  component: PlotBlock,
} as Meta;

export const Normal: Story = () => <PlotBlock {...props} />;

const withMessageArgs = {
  errorMessage: 'Something awful just happened',
};
export const WithErrorMessage: Story<typeof withMessageArgs> = (extraProps) => (
  <PlotBlock {...props} {...extraProps} />
);
WithErrorMessage.args = withMessageArgs;

import { noop } from '@decipad/utils';
import { Meta, StoryFn } from '@storybook/react';
import { ComponentProps } from 'react';
import { PlotBlock } from './PlotBlock';

const plotParamProps: Record<string, string> = {};

const setter = (prop: string) => (value: string) => {
  plotParamProps[prop] = value;
};

const plotResult: ComponentProps<typeof PlotBlock>['result'] = {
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
  plotParams: {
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
  },
  result: plotResult,
};

export default {
  title: 'Organisms / Editor / Charts / Block',
  component: PlotBlock,
} as Meta;

export const Normal: StoryFn = () => <PlotBlock {...props} />;

const withMessageArgs = {
  errorMessage: 'Something awful just happened',
};
export const WithErrorMessage: StoryFn<typeof withMessageArgs> = (
  extraProps
) => <PlotBlock {...props} {...extraProps} />;
WithErrorMessage.args = withMessageArgs;

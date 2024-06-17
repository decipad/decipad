import { MarkType } from '@decipad/editor-types';
import { render } from '@testing-library/react';
import { ComponentProps } from 'react';
import { PlotBlock } from './PlotBlock';

import { ToastDisplay } from 'libs/ui/src/shared';
import { SessionProvider } from 'next-auth/react';

let props: Record<string, string>;
let wrapper: React.FC<React.PropsWithChildren<unknown>>;
beforeEach(() => {
  props = {};

  wrapper = ({ children }) => (
    <SessionProvider
      session={{
        expires: new Date(Date.now() + 1000000).toISOString(),
        user: {
          name: 'userName',
          email: 'user@email.com',
        },
      }}
    >
      <ToastDisplay>{children}</ToastDisplay>
    </SessionProvider>
  );
});

const setter = (prop: string) => (value: string) => {
  props[prop] = value;
};

const firstDataLabel = 'label 1';
const result: ComponentProps<typeof PlotBlock>['result'] = {
  data: {
    table: [
      { aa: firstDataLabel, bb: 2 },
      { aa: 'label 2', bb: 20 },
      { aa: 'label 3', bb: 26 },
      { aa: 'label 4', bb: 17 },
    ],
  },
  setYAxisLabel: setter('xAxisLabel'),
  setXAxisLabel: setter('yAxisLabel'),
};

const setArray = () => {};

const plotParams: (
  markType: MarkType,
  sourceVarName?: string
) => ComponentProps<typeof PlotBlock>['plotParams'] = (
  markType,
  sourceVarName
) => ({
  sourceVarName:
    sourceVarName === undefined ? 'source var name' : sourceVarName,
  sourceExprRefOptions: [
    'exprRef_sTyUI7bAdmn0_OyxJz_Oj',
    'exprRef_sTyUI7bAdmn0_OyxJz_Og',
  ],
  columnTypeOptions: [{ kind: 'table' } as any, { kind: 'table' }],
  sourceVarNameOptions: [
    'source var name option 1',
    'source var name option 2',
  ],
  columnNameOptions: ['column name option 1', 'column name option 2'],
  markType,
  xColumnName: 'x column name',
  yColumnName: 'y column name',
  y2ColumnName: 'y2 column name',
  sizeColumnName: 'size column name',
  colorColumnName: 'color column name',
  thetaColumnName: 'color column name',
  colorScheme: 'monochrome_blue',
  shape: '',
  xAxisLabel: '',
  yAxisLabel: '',
  orientation: 'horizontal',
  otherColumnNames: [],
  yColumnNames: [],
  yColumnChartTypes: [],
  barVariant: 'grouped',
  lineVariant: 'area100',
  arcVariant: 'simple',
  startFromZero: true,
  groupByX: true,
  grid: true,
  showDataLabel: false,
  schema: 'jun-2024',
  setSourceVarName: setter('sourceVarName'),
  setMarkType: setter('markType'),
  setXColumnName: setter('xColumnName'),
  setYColumnName: setter('yColumnName'),
  setY2ColumnName: setter('y2ColumnName'),
  setSizeColumnName: setter('sizeColumnName'),
  setColorColumnName: setter('colorColumnName'),
  setThetaColumnName: setter('thetaColumnName'),
  setColorScheme: setter('colorScheme'),
  setShape: setter('shape'),
  setYAxisLabel: setter('xAxisLabel'),
  setXAxisLabel: setter('yAxisLabel'),
  setLabelColumnName: setter('labelColumnName'),
  setOtherYColumnNames: setArray,
  setOrientation: setter('orientation'),
  setYColumnNames: setArray,
  setYColumnChartTypes: setArray,
  setBarVariant: setter('barVariant'),
  setLineVariant: setter('lineVariant'),
  setArcVariant: setter('arcVariant'),
  setGrid: (value: boolean) => {
    props.grid = value ? 'true' : 'false';
  },
  setStartFromZero: (value: boolean) => {
    props.startFromZero = value ? 'true' : 'false';
  },
  setGroupByX: (group: boolean) => {
    props.groupByX = group ? 'true' : 'false';
  },
  setShowDataLabel: (value: boolean) => {
    props.showDataLabel = value ? 'true' : 'false';
  },
});

const plotProps: (
  markType: MarkType,
  sourceVarName?: string
) => ComponentProps<typeof PlotBlock> = (markType, sourceVarName) => ({
  title: 'Title',
  readOnly: false,
  result,
  chartUuid: 'chart-123',
  plotParams: plotParams(markType, sourceVarName),
});

it('displays the "Select a table" component if no table selected', () => {
  const { queryByText } = render(
    <PlotBlock {...plotProps('arc', '')} readOnly={false} />,
    { wrapper }
  );

  expect(queryByText(/select a table/i)).toBeInTheDocument();
});

it('displays the plot settings for a line plot unless readonly', async () => {
  const { queryAllByText, rerender } = render(
    <PlotBlock {...plotProps('line')} readOnly={false} />,
    { wrapper }
  );
  expect(queryAllByText('Settings')).not.toHaveLength(0);

  rerender(<PlotBlock {...plotProps('line')} readOnly />);
  expect(queryAllByText('Settings')).toHaveLength(0);
});

it('displays the plot settings for a pie chart unless readonly', async () => {
  const { queryAllByText, rerender } = render(
    <PlotBlock {...plotProps('arc')} readOnly={false} />,
    { wrapper }
  );
  expect(queryAllByText('Settings')).not.toHaveLength(0);

  rerender(<PlotBlock {...plotProps('arc')} readOnly />);
  expect(queryAllByText('Settings')).toHaveLength(0);
});

it('displays the plot settings for an area chart unless readonly', async () => {
  const { queryAllByText, rerender } = render(
    <PlotBlock {...plotProps('area')} readOnly={false} />,
    { wrapper }
  );
  expect(queryAllByText('Settings')).not.toHaveLength(0);

  rerender(<PlotBlock {...plotProps('area')} readOnly />);
  expect(queryAllByText('Settings')).toHaveLength(0);
});

it('displays the plot settings for a scatter plot unless readonly', async () => {
  const { queryAllByText, rerender } = render(
    <PlotBlock {...plotProps('point')} readOnly={false} />,
    { wrapper }
  );
  expect(queryAllByText('Settings')).not.toHaveLength(0);

  rerender(<PlotBlock {...plotProps('point')} readOnly />);
  expect(queryAllByText('Settings')).toHaveLength(0);
});

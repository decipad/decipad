import {
  AreaChart,
  BarChart,
  LineChart,
  PieChart,
  PointChart,
} from 'libs/ui/src/icons';
import { colorSchemes } from 'libs/ui/src/primitives';
import { ReactNode } from 'react';

export type StringSetter<T extends string | undefined = string> = (
  str: T
) => void;

export const markTypes = ['line', 'bar', 'arc', 'area', 'point'] as const;

export type MarkType = typeof markTypes[number];

export const markTypeIcons: Record<MarkType, ReactNode> = {
  bar: <BarChart />,
  line: <LineChart />,
  point: <PointChart />,
  arc: <PieChart />,
  area: <AreaChart />,
};

export const scatterCharts = ['point', 'circle', 'square', 'tick'];

export const markTypeNames: Record<MarkType, string> = {
  bar: 'Bar',
  line: 'Line',
  point: 'Scatter',
  area: 'Area',
  arc: 'Pie',
};

export type LineChartVariant = 'simple' | 'area' | 'area100';
export type BarChartVariant = 'grouped' | 'stacked' | 'stacked100';

export interface LineChartStyleOption {
  key: LineChartVariant;
  type: 'line';
  label: string;
}

export interface BarChartStyleOption {
  key: BarChartVariant;
  type: 'bar';
  label: string;
}

export type ChartStyleOption = LineChartStyleOption | BarChartStyleOption;

export interface PlotParamsProps {
  readonly sourceVarName: string;
  readonly sourceVarNameOptions: ReadonlyArray<string>;
  readonly sourceExprRefOptions?: ReadonlyArray<string>;
  readonly setSourceVarName: StringSetter;
  readonly markType: MarkType;
  readonly setMarkType: StringSetter;
  readonly columnNameOptions: ReadonlyArray<string>;
  readonly xColumnName?: string;
  readonly setXColumnName: StringSetter;
  readonly yColumnName?: string;
  readonly labelColumnName?: string;
  readonly setLabelColumnName: StringSetter;
  readonly setYColumnName: StringSetter;
  readonly sizeColumnName: string;
  readonly setSizeColumnName: StringSetter;
  readonly colorColumnName: string;
  readonly setColorColumnName: StringSetter;
  readonly thetaColumnName: string;
  readonly setThetaColumnName: StringSetter;
  readonly colorScheme?: string;
  readonly setColorScheme: StringSetter;
  readonly shape: string;
  readonly setShape: StringSetter;
  readonly y2ColumnName: string;
  readonly setY2ColumnName: StringSetter;
  readonly otherColumnNames: string[];
  readonly setOtherYColumnNames: (columnNames: string[]) => void;
  readonly orientation: 'vertical' | 'horizontal';
  readonly setOrientation: (orientation: 'vertical' | 'horizontal') => void;
  readonly barVariant: BarChartVariant;
  readonly setBarVariant: (variant: BarChartVariant) => void;
  readonly lineVariant: LineChartVariant;
  readonly setLineVariant: (variant: LineChartVariant) => void;
  readonly grid: boolean;
  readonly setGrid: (grid: boolean) => void;
  readonly startFromZero: boolean;
  readonly setStartFromZero: (startFromZero: boolean) => void;
}

export type SubMenuKey =
  | 'source-table'
  | 'chart-type'
  | 'shape'
  | 'colors'
  | 'color-scheme'
  | 'slice-size'
  | 'label'
  | 'value'
  | 'scatterlabel'
  | 'point-size'
  | 'color-scheme_monochrome'
  | 'color-scheme_multicolor'
  | 'addvalue'
  | 'chart-variant'
  | 'value2';

export type ColorSchemeUniqueName = keyof typeof colorSchemes;

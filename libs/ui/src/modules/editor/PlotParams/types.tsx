import { ChartColorSchemeKeys } from '@decipad/editor-types';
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

interface PlotParamsFunctions {
  readonly setSourceVarName: StringSetter;
  readonly setMarkType: StringSetter;
  readonly setXColumnName: StringSetter;
  readonly setYColumnName: StringSetter;
  readonly setLabelColumnName: StringSetter;
  readonly setSizeColumnName: StringSetter;
  readonly setColorColumnName: StringSetter;
  readonly setThetaColumnName: StringSetter;
  readonly setColorScheme: StringSetter;
  readonly setShape: StringSetter;
  readonly setY2ColumnName: StringSetter;
  readonly setOtherYColumnNames: (columnNames: string[]) => void;
  readonly setOrientation: (orientation: 'vertical' | 'horizontal') => void;
  readonly setBarVariant: (variant: BarChartVariant) => void;
  readonly setLineVariant: (variant: LineChartVariant) => void;
  readonly setGrid: (grid: boolean) => void;
  readonly setStartFromZero: (startFromZero: boolean) => void;
}

export interface PlotParamsVariables {
  readonly sourceVarName: string;
  readonly sourceVarNameOptions: ReadonlyArray<string>;
  readonly sourceExprRefOptions?: ReadonlyArray<string>;
  readonly markType: MarkType;
  readonly columnNameOptions: ReadonlyArray<string>;
  readonly xColumnName?: string;
  readonly yColumnName?: string;
  readonly labelColumnName?: string;
  readonly sizeColumnName: string;
  readonly colorColumnName: string;
  readonly thetaColumnName: string;
  readonly colorScheme?: ChartColorSchemeKeys;
  readonly shape: string;
  readonly y2ColumnName: string;
  readonly otherColumnNames: string[];
  readonly orientation: 'vertical' | 'horizontal';
  readonly barVariant: BarChartVariant;
  readonly lineVariant: LineChartVariant;
  readonly grid: boolean;
  readonly startFromZero: boolean;
}

export type PlotParamsProps = PlotParamsFunctions & PlotParamsVariables;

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

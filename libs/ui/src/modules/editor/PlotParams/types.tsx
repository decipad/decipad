import {
  ChartColorSchemeKeys,
  MarkType,
  PlotArcVariant,
  PlotBarVariant,
  PlotLineVariant,
} from '@decipad/editor-types';
import { SerializedType } from '@decipad/language-interfaces';
import {
  AreaChart,
  BarChart,
  LineChart,
  PieChart,
  PointChart,
} from 'libs/ui/src/icons';
import { ComboChart } from 'libs/ui/src/icons/ComboChart';
import { colorSchemes } from 'libs/ui/src/primitives';
import { ReactNode } from 'react';

export type StringSetter<T extends string | undefined = string> = (
  str: T
) => void;

export const markTypeIcons: Record<MarkType, ReactNode> = {
  bar: <BarChart />,
  line: <LineChart />,
  point: <PointChart />,
  arc: <PieChart />,
  area: <AreaChart />,
  combo: <ComboChart />,
};

export const scatterCharts = ['point', 'circle', 'square', 'tick'];

export const markTypeNames: Record<MarkType, string> = {
  bar: 'Bar',
  line: 'Line',
  point: 'Scatter',
  area: 'Area',
  arc: 'Pie',
  combo: 'Combo',
};

export interface LineChartStyleOption {
  key: PlotLineVariant;
  type: 'line';
  label: string;
}

export interface BarChartStyleOption {
  key: PlotBarVariant;
  type: 'bar';
  label: string;
}

export interface ArcChartStyleOption {
  key: PlotArcVariant;
  type: 'arc';
  label: string;
}

export type ChartStyleOption =
  | LineChartStyleOption
  | BarChartStyleOption
  | ArcChartStyleOption;

interface PlotParamsFunctions {
  readonly setSourceVarName: StringSetter;
  readonly setMarkType: StringSetter;
  readonly setXColumnName: StringSetter;
  readonly setYColumnName: StringSetter;
  readonly setLabelColumnName: StringSetter;
  readonly setSizeColumnName: StringSetter;
  readonly setColorScheme: StringSetter;
  readonly setShape: StringSetter;
  readonly setY2ColumnName: StringSetter;
  readonly setOtherYColumnNames: (columnNames: string[]) => void;
  readonly setOrientation: (orientation: 'vertical' | 'horizontal') => void;
  readonly setBarVariant: (variant: PlotBarVariant) => void;
  readonly setLineVariant: (variant: PlotLineVariant) => void;
  readonly setArcVariant: (variant: PlotArcVariant) => void;
  readonly setGrid: (grid: boolean) => void;
  readonly setStartFromZero: (startFromZero: boolean) => void;
  readonly setShowDataLabel: (show: boolean) => void;
}

export interface PlotParamsVariables {
  readonly sourceVarName: string;
  readonly sourceVarNameOptions: ReadonlyArray<string>;
  readonly sourceExprRefOptions?: ReadonlyArray<string>;
  readonly columnNameOptions: ReadonlyArray<string>;
  readonly columnTypeOptions: ReadonlyArray<SerializedType>;
  readonly xColumnName: string;
  readonly yColumnName: string;
  readonly labelColumnName?: string;
  readonly sizeColumnName: string;
  readonly markType: MarkType;
  readonly colorScheme?: ChartColorSchemeKeys;
  readonly shape: string;
  readonly y2ColumnName: string;
  readonly otherColumnNames: string[];
  readonly orientation: 'vertical' | 'horizontal';
  readonly barVariant: PlotBarVariant;
  readonly lineVariant: PlotLineVariant;
  readonly arcVariant: PlotArcVariant;
  readonly grid: boolean;
  readonly startFromZero: boolean;
  readonly showDataLabel: boolean;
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

export type TablePickerProps = { resetChart: () => void } & Pick<
  PlotParamsProps,
  'sourceVarNameOptions' | 'sourceExprRefOptions' | 'setSourceVarName'
>;

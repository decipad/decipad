import type {
  BasePlotProps,
  ChartColorSchemeKeys,
  PlotArcVariant,
  PlotBarVariant,
  PlotLineVariant,
  PlotOrientation,
} from '@decipad/editor-types';

export interface ChartProps extends BasePlotProps {
  readonly table: any[];
  readonly stackOffset?: 'expand' | 'none' | 'wiggle' | 'silhouette';
  readonly colorScheme: ChartColorSchemeKeys; // required
}

export interface WithAxisLabels {
  readonly xAxisLabel?: string;
  readonly yAxisLabel?: string;
  readonly setXAxisLabel?: (label: string) => void;
  readonly setYAxisLabel?: (label: string) => void;
}
export interface PieChartProps
  extends Pick<
    ChartProps,
    'table' | 'xColumnName' | 'yColumnNames' | 'colorScheme'
  > {
  readonly arcVariant?: PlotArcVariant;
  readonly showDataLabel?: boolean;
}

export interface RadarChartProps
  extends Pick<
    ChartProps,
    'table' | 'xColumnName' | 'yColumnNames' | 'colorScheme'
  > {
  readonly grid?: boolean;
}

export interface AreaChartProps
  extends WithAxisLabels,
    Pick<
      ChartProps,
      | 'table'
      | 'xColumnName'
      | 'yColumnNames'
      | 'colorScheme'
      | 'stackOffset'
      | 'lineVariant'
    > {
  readonly orientation?: PlotOrientation;
  readonly grid?: boolean;
  readonly startFromZero?: boolean;
  readonly showDataLabel?: boolean;
}

export interface ScatterChartProps
  extends WithAxisLabels,
    Pick<
      ChartProps,
      | 'table'
      | 'xColumnName'
      | 'yColumnNames'
      | 'colorScheme'
      | 'sizeColumnName'
    > {
  readonly orientation?: PlotOrientation;
  readonly grid?: boolean;
  readonly startFromZero?: boolean;
  readonly showDataLabel?: boolean;
  readonly labelColumnName?: string;
}
export interface LineChartProps
  extends WithAxisLabels,
    Pick<ChartProps, 'table' | 'xColumnName' | 'yColumnNames' | 'colorScheme'> {
  readonly lineVariant?: PlotLineVariant;
  readonly orientation?: PlotOrientation;
  readonly grid?: boolean;
  readonly startFromZero?: boolean;
  readonly showDataLabel?: boolean;
}

export interface BarChartProps
  extends WithAxisLabels,
    Pick<ChartProps, 'table' | 'xColumnName' | 'yColumnNames' | 'colorScheme'> {
  readonly barVariant?: PlotBarVariant;
  readonly orientation?: PlotOrientation;
  readonly grid?: boolean;
  readonly startFromZero?: boolean;
  readonly showDataLabel?: boolean;
}

export interface ComboChartProps
  extends WithAxisLabels,
    Pick<ChartProps, 'table' | 'xColumnName' | 'yColumnNames' | 'colorScheme'> {
  readonly yColumnChartType?: string[];
  readonly orientation?: 'horizontal' | 'vertical';
  readonly grid?: boolean;
  readonly startFromZero?: boolean;
  readonly showDataLabel?: boolean;
}

export interface BarLabelProps {
  readonly orientation: PlotOrientation;
  readonly barVariant: PlotBarVariant;
  readonly referenceValue: number;
}

export interface FunnelChartProps
  extends Pick<
    ChartProps,
    'table' | 'xColumnName' | 'yColumnNames' | 'colorScheme'
  > {
  readonly orientation?: PlotOrientation;
  readonly grid?: boolean;
  readonly showDataLabel?: boolean;
}

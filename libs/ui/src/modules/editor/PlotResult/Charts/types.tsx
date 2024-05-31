import type {
  BasePlotProps,
  ChartColorSchemeKeys,
  PlotArcVariant,
  PlotBarVariant,
  PlotLineVariant,
  PlotOrientation,
} from '@decipad/editor-types';
import type { PlotResultProps } from '../PlotResult.types';

export interface ChartProps extends BasePlotProps {
  readonly table: any[];
  readonly stackOffset?: 'expand' | 'none' | 'wiggle' | 'silhouette';
  readonly colorScheme: ChartColorSchemeKeys; // required
}

export interface PieChartProps
  extends Pick<
    ChartProps,
    'table' | 'xColumnName' | 'yColumnNames' | 'colorScheme'
  > {
  readonly arcVariant?: PlotArcVariant;
  readonly showDataLabel?: boolean;
}

export interface AreaChartProps
  extends Pick<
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
}

export interface ScatterChartProps
  extends Pick<
    ChartProps,
    | 'table'
    | 'xColumnName'
    | 'yColumnNames'
    | 'colorScheme'
    | 'labelColumnName'
    | 'sizeColumnName'
  > {
  readonly orientation?: PlotOrientation;
  readonly grid?: boolean;
  readonly startFromZero?: boolean;
}
export interface LineChartProps
  extends Pick<
      ChartProps,
      'table' | 'xColumnName' | 'yColumnNames' | 'colorScheme'
    >,
    Pick<PlotResultProps, 'typeForColumnName'> {
  readonly lineVariant?: PlotLineVariant;
  readonly orientation?: PlotOrientation;
  readonly grid?: boolean;
  readonly startFromZero?: boolean;
}

export interface BarChartProps
  extends Pick<
    ChartProps,
    'table' | 'xColumnName' | 'yColumnNames' | 'colorScheme'
  > {
  readonly barVariant?: PlotBarVariant;
  readonly orientation?: PlotOrientation;
  readonly grid?: boolean;
  readonly startFromZero?: boolean;
}

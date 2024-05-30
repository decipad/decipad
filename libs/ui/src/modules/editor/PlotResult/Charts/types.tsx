import type {
  BasePlotProps,
  ChartColorSchemeKeys,
  PlotArcVariant,
  PlotOrientation,
} from '@decipad/editor-types';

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

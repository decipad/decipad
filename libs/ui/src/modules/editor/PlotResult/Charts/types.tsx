import type {
  BasePlotProps,
  ChartColorSchemeKeys,
  PlotArcVariant,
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

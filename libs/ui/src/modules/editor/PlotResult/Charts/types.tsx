import {
  ChartColorSchemeKeys,
  PlotArcVariant,
  PlotBarVariant,
  PlotLineVariant,
  PlotOrientation,
} from '@decipad/editor-types';

export interface ChartProps {
  readonly table: any[];
  readonly xColumnName: string;
  readonly yColumnName: string;
  readonly labelColumnName?: string;
  readonly sizeColumnName?: string;
  readonly colorScheme: ChartColorSchemeKeys;
  readonly orientation?: PlotOrientation;
  readonly barVariant?: PlotBarVariant;
  readonly lineVariant?: PlotLineVariant;
  readonly arcVariant?: PlotArcVariant;
  readonly stackOffset?: 'expand' | 'none' | 'wiggle' | 'silhouette';
  readonly otherColumnNames?: string[];
  readonly startFromZero?: boolean;
  readonly grid?: boolean;
  readonly showDataLabel?: boolean;
}

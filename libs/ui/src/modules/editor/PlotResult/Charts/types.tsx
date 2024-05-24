import { ChartColorSchemeKeys } from '@decipad/editor-types';

export interface ChartProps {
  readonly table: any[];
  readonly xColumnName?: string;
  readonly yColumnName?: string;
  readonly labelColumnName?: string;
  readonly sizeColumnName?: string;
  readonly markType: MarkType;
  readonly colorScheme: ChartColorSchemeKeys;
  readonly orientation?: 'horizontal' | 'vertical';
  readonly barVariant?: 'grouped' | 'stacked' | 'stacked100';
  readonly lineVariant?: 'simple' | 'area' | 'area100';
  readonly stackOffset?: 'expand' | 'none' | 'wiggle' | 'silhouette';
  readonly otherColumnNames?: string[];
  readonly startFromZero?: boolean;
  readonly grid?: boolean;
}

export type MarkType =
  | 'circle'
  | 'square'
  | 'tick'
  | 'point'
  | 'circle'
  | 'tick'
  | 'square';

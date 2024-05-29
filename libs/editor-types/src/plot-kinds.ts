import { SerializedType } from '@decipad/language-interfaces';
import type { PlotElement } from './interactive-elements';

export type ChartColorSchemeKeys =
  | 'monochrome_purple'
  | 'monochrome_red'
  | 'monochrome_gray'
  | 'monochrome_yellow'
  | 'monochrome_blue'
  | 'monochrome_green'
  | 'monochrome_orange'
  | 'multicolor_purple'
  | 'multicolor_red'
  | 'multicolor_gray'
  | 'multicolor_yellow'
  | 'multicolor_blue'
  | 'multicolor_green'
  | 'multicolor_orange';

export const PlotDefaultColorScheme: ChartColorSchemeKeys = 'multicolor_orange';

export type StringSetter = (value: string) => void;

export type PlotOrientation = 'vertical' | 'horizontal';
export type PlotBarVariant = 'grouped' | 'stacked' | 'stacked100';
export type PlotLineVariant = 'simple' | 'area' | 'area100';
export type PlotArcVariant = 'simple' | 'donut';

export type PlotParams = Omit<PlotElement, 'children' | 'id' | 'type'> & {
  readonly sourceVarNameOptions: string[];
  readonly sourceExprRefOptions: string[];
  readonly columnNameOptions: string[];
  readonly columnTypeOptions: SerializedType[];
  readonly setSourceVarName: StringSetter;
  readonly setMarkType: StringSetter;
  readonly setXColumnName: StringSetter;
  readonly setYColumnName: StringSetter;
  readonly setSizeColumnName: StringSetter;
  readonly setColorScheme: StringSetter;
  readonly setY2ColumnName: StringSetter;
  readonly setOtherYColumnNames: (columnNames: string[]) => void;
  readonly orientation: PlotOrientation;
  readonly setOrientation: (orientation: PlotOrientation) => void;
  readonly barVariant: PlotBarVariant;
  readonly setBarVariant: (variant: PlotBarVariant) => void;
  readonly lineVariant: PlotLineVariant;
  readonly setLineVariant: (variant: PlotLineVariant) => void;
  readonly arcVariant: PlotArcVariant;
  readonly setArcVariant: (variant: PlotArcVariant) => void;
  readonly grid: boolean;
  readonly setGrid: (grid: boolean) => void;
  readonly showDataLabel: boolean;
  readonly setShowDataLabel: (show: boolean) => void;
  readonly startFromZero: boolean;
  readonly setStartFromZero: (grid: boolean) => void;
  readonly labelColumnName?: string;
  readonly setLabelColumnName: StringSetter;
};

export const defaultPlotParams: Pick<
  PlotParams,
  | 'barVariant'
  | 'lineVariant'
  | 'arcVariant'
  | 'grid'
  | 'showDataLabel'
  | 'startFromZero'
  | 'orientation'
> & { colorScheme: ChartColorSchemeKeys } = {
  barVariant: 'grouped',
  lineVariant: 'simple',
  arcVariant: 'simple',
  orientation: 'horizontal',
  grid: true,
  startFromZero: true,
  showDataLabel: false,
  colorScheme: PlotDefaultColorScheme,
};

export const markTypes = [
  'line',
  'bar',
  'arc',
  'combo',
  'area',
  'point',
] as const;

export type MarkType = typeof markTypes[number];

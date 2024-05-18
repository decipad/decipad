export interface ChartProps {
  readonly table: any[];
  xColumnName: string;
  yColumnName: string;
  colorScheme: string;
  orientation: 'horizontal' | 'vertical';
  otherColumnNames?: string[];
  startFromZero: boolean;
  grid: boolean;
}

import { SerializedType } from '@decipad/language-interfaces';
import { SerializedStyles } from '@emotion/react';
import React, { CSSProperties, ComponentProps } from 'react';
import { Tooltip } from 'recharts';
import { Props as DefaultLegendContentProps } from 'recharts/types/component/DefaultLegendContent';
import { ChartProps } from '../Charts/types';

export type RechartTooltipProps = ComponentProps<typeof Tooltip>;
export type RechartPayloadProps = RechartTooltipProps['payload'];

export type ScatterTooltipProps = {
  readonly labelColumnName?: string;
  readonly customColor?: string;
  readonly payload: any[];
};

export type PieLegendProps = {
  wrapperStyle?: CSSProperties;
} & DefaultLegendContentProps;

export type CustomToolTripProps = RechartTooltipProps &
  (
    | {
        readonly type: 'Scatter';
        readonly customColor?: string;
        readonly labelColumnName?: string;
      }
    | {
        readonly type: 'Pie';
        readonly total: number;
      }
    | {
        readonly type: 'Line' | 'Area' | 'Default';
      }
  );

export type CustomToolTripPropsWithPayload = CustomToolTripProps & {
  readonly payload: NonNullable<RechartPayloadProps>;
};

export type CustomTooltipWithTotal = CustomToolTripPropsWithPayload & {
  total?: number;
};
export type CustomTooltipWithGrowth = CustomToolTripPropsWithPayload & {
  growth?: GrowthData;
};
export type TooltipAtomProps = {
  readonly iconStyle: SerializedStyles;
  readonly name: string | number;
  readonly value: number | string;
  readonly context?: React.ReactNode;
};

export type RadiusProps = [number, number, number, number];

export type AxisProps = {
  xColumnType?: SerializedType;
  tickFormatter?: (value: number) => string;
  xAxisOffset?: number;
  yAxisOffset?: number;
  xAxisLabel?: string;
  setXAxisLabel?: (label: string) => void;
  yAxisLabel?: string;
  setYAxisLabel?: (label: string) => void;
  isExporting?: boolean;
} & Pick<ChartProps, 'startFromZero' | 'xColumnName'>;

export interface DataEntry {
  [key: string]: any;
}

export interface GrowthData {
  [key: string]: number | undefined;
}

interface DataEntryWithGrowth extends DataEntry {
  growth: GrowthData;
}

export type DataWithGrowth = DataEntryWithGrowth[];

export type CustomTooltipWithGrowthProps = Partial<CustomToolTripProps> & {
  growth?: GrowthData;
};

export interface calculateTextWithProps {
  readonly fontSize: number;
  readonly text: string;
  readonly defaultResponse?: number;
}

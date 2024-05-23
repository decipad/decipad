import { SerializedStyles } from '@emotion/react';
import { ComponentProps } from 'react';
import { Tooltip } from 'recharts';

export type RechartTooltipProps = ComponentProps<typeof Tooltip>;

export type PayloadEntry = {
  name: string | number;
  value: string | number | (string | number)[];
  color?: string;
  [key: string]: any;
};

export type ScatterTooltipProps = {
  labelColumnName: string;
  customColor: string;
  payload: any[];
};

export type CustomToolTripProps = RechartTooltipProps &
  (
    | {
        readonly type: 'Scatter';
        readonly customColor: string;
      }
    | {
        readonly type: 'Pie' | 'Line' | 'Area';
      }
  );

export type CustomToolTripPropsWithPayload = CustomToolTripProps & {
  readonly payload: NonNullable<RechartTooltipProps['payload']>;
};

export type TooltipAtomProps = {
  iconStyle: SerializedStyles;
  name: string | number;
  value: number | string;
};

import { SerializedStyles } from '@emotion/react';
import { ComponentProps } from 'react';
import { Tooltip } from 'recharts';

export type RechartTooltipProps = ComponentProps<typeof Tooltip>;

export type PayloadEntry = {
  readonly name: string | number;
  readonly value: string | number | (string | number)[];
  readonly color?: string;
  readonly [key: string]: any;
};

export type ScatterTooltipProps = {
  readonly labelColumnName: string;
  readonly customColor?: string;
  readonly payload: any[];
};

export type CustomToolTripProps = RechartTooltipProps &
  (
    | {
        readonly type: 'Scatter';
        readonly customColor: string;
        readonly labelColumnName: string;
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

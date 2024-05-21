/** @jsxImportSource @emotion/react */
import { SerializedStyles, css } from '@emotion/react';
import { p14Bold, p14Regular, p24Medium } from 'libs/ui/src/primitives';
import { MenuSeparator } from 'libs/ui/src/shared';
import { ComponentProps, FC } from 'react';
import { Tooltip } from 'recharts';
import { formatNumbersForCharts } from '../helpers';
import { chartToolTipStyle } from './styles';
const seriesContainerStyle = css`
  margin-bottom: 5px;
`;

const seriesLabelStyle = css(p14Regular, {
  display: 'flex',
  justifyContent: 'space-between',
});

const nameValueContainerStyle = css`
  display: flex;
  align-items: left;
  flex-grow: 1;
  margin-left: 8px;
`;

const nameStyle = css`
  margin-left: 8px;
  flex-grow: 1;
`;

const circleStyle = (color: string) => css`
  align-self: center;
  width: 8px;
  height: 8px;
  background-color: ${color};
  border-radius: 50%;
`;

type RechartTooltipProps = ComponentProps<typeof Tooltip>;

type CustomToolTripProps = RechartTooltipProps &
  (
    | {
        readonly type: 'Scatter';
        readonly labelColumnName: string;
        readonly customColor: string;
      }
    | {
        type: 'Pie' | 'Line' | 'Area';
      }
  );

type TooltipAtomProps = {
  iconStyle: SerializedStyles;
  name: string | number;
  value: number;
};

const valueStyle = [p14Bold, { marginLeft: 50 }];

const TooltipAtom: FC<TooltipAtomProps> = ({ iconStyle, name, value }) => {
  return (
    <div css={seriesContainerStyle}>
      <div css={seriesLabelStyle}>
        <div css={nameValueContainerStyle}>
          <span css={iconStyle} />
          <span css={nameStyle}>{name}</span>
        </div>
        <span css={valueStyle}>{formatNumbersForCharts(value)}</span>
      </div>
    </div>
  );
};

export const CustomTooltip = (props: CustomToolTripProps) => {
  const { active, payload, label, type } = props;
  if (!active || !payload || !payload.length) {
    return null;
  }

  const cuteLabel =
    type === 'Scatter' ? payload[0]?.payload?.[props.labelColumnName] : '';
  const theLabel = cuteLabel || label;
  const seenNames = new Set();
  return (
    <div css={chartToolTipStyle}>
      {payload
        .filter(
          (p) =>
            type === 'Scatter' || (p.color && /^#[0-9A-F]{6}$/i.test(p.color))
        )
        .filter((entry) => {
          if (seenNames.has(entry.name)) {
            return false;
          }
          seenNames.add(entry.name);
          return true;
        })
        .map((entry, index) => {
          const iconStyle = circleStyle(
            type === 'Scatter' ? props.customColor : entry.color ?? '#CCC'
          );
          if (entry.name && entry.value)
            return (
              <TooltipAtom
                key={`item-${entry.name}-tooltip-${index}`}
                name={entry.name}
                value={entry.value}
                iconStyle={iconStyle}
              />
            );
          return null;
        })}
      {theLabel && (
        <>
          <MenuSeparator />
          <div css={p24Medium}>{theLabel}</div>
        </>
      )}
    </div>
  );
};

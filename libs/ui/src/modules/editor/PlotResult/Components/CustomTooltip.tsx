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

type ScatterTooltipProps = {
  labelColumnName: string;
  customColor: string;
  payload: any[];
};

type CustomToolTripProps = RechartTooltipProps &
  (
    | {
        readonly type: 'Scatter';
        readonly customColor: string;
      }
    | {
        readonly type: 'Pie' | 'Line' | 'Area';
      }
  );

type CustomToolTripPropsWithPayload = CustomToolTripProps & {
  readonly payload: NonNullable<RechartTooltipProps['payload']>;
};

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

const filterSeenNames = (payload: any[]) => {
  const seenNames = new Set();
  return payload.filter((entry) => {
    if (seenNames.has(entry.name)) {
      return false;
    }
    seenNames.add(entry.name);
    return true;
  });
};

const ScatterTooltip: FC<ScatterTooltipProps> = ({ customColor, payload }) => {
  const filteredPayload = filterSeenNames(payload);

  return (
    <>
      {filteredPayload.map((entry, index) => {
        const iconStyle = circleStyle(customColor);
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
    </>
  );
};

const PieTooltip: FC<CustomToolTripPropsWithPayload> = ({ payload }) => {
  return (
    <>
      {payload.map((entry, index) => {
        const { value, name, color } = entry;

        const iconStyle = circleStyle(color ?? '#CCC');
        if (name && value)
          return (
            <TooltipAtom
              key={`item-${name}-tooltip-${index}`}
              name={name}
              value={value}
              iconStyle={iconStyle}
            />
          );
        return null;
      })}
    </>
  );
};

const DefaultTooltip: FC<CustomToolTripPropsWithPayload> = ({ payload }) => {
  const filteredPayload = filterSeenNames(payload).filter(
    (p) => p.color && /^#[0-9A-F]{6}$/i.test(p.color)
  );

  return (
    <>
      {filteredPayload.map((entry, index) => {
        const iconStyle = circleStyle(entry.color ?? '#CCC');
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
    </>
  );
};

const ScatterLabel: FC<ScatterTooltipProps> = ({
  payload,
  labelColumnName,
}) => {
  const cuteLabel = payload[0]?.payload?.[labelColumnName];
  return (
    cuteLabel && (
      <>
        <MenuSeparator />
        <div css={p24Medium}>{cuteLabel}</div>
      </>
    )
  );
};

export const CustomTooltip = (props: CustomToolTripProps) => {
  const { active, payload, label, type } = props;
  if (!active || !payload || !payload.length) {
    return null;
  }

  return (
    <div css={chartToolTipStyle}>
      {type === 'Scatter' ? (
        <>
          <ScatterTooltip
            labelColumnName={props.labelColumnName}
            customColor={props.customColor}
            payload={payload}
          />
          <ScatterLabel
            payload={payload}
            labelColumnName={props.labelColumnName}
          />
        </>
      ) : type === 'Pie' ? (
        <PieTooltip payload={payload} />
      ) : (
        <DefaultTooltip payload={payload} />
      )}
      {label && type !== 'Scatter' && (
        <>
          <MenuSeparator />
          <div css={p24Medium}>{label}</div>
        </>
      )}
    </div>
  );
};

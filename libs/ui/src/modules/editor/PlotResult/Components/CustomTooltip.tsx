/** @jsxImportSource @emotion/react */
import { cssVar, p24Medium } from 'libs/ui/src/primitives';
import { MenuSeparator } from 'libs/ui/src/shared';
import { FC } from 'react';
import { formatNumbersForCharts } from '../helpers';
import {
  chartToolTipStyle,
  circleStyle,
  nameStyle,
  nameValueContainerStyle,
  seriesContainerStyle,
  seriesLabelStyle,
  valueStyle,
} from './styles';
import {
  CustomToolTripProps,
  CustomToolTripPropsWithPayload,
  ScatterTooltipProps,
  TooltipAtomProps,
} from './types';

type PayloadEntry = {
  name: string | number;
  value: string | number | (string | number)[];
  color?: string;
  [key: string]: any; // For any additional properties in the payload entries
};

const TooltipAtom: FC<TooltipAtomProps> = ({ iconStyle, name, value }) => {
  return (
    <div css={seriesContainerStyle}>
      <div css={seriesLabelStyle}>
        <div css={nameValueContainerStyle}>
          <span css={iconStyle} />
          <span css={nameStyle}>{name}</span>
        </div>
        <span css={valueStyle}>
          {typeof value === 'number' ? formatNumbersForCharts(value) : value}
        </span>
      </div>
    </div>
  );
};

const filterSeenNames = (payload: PayloadEntry[]): PayloadEntry[] => {
  const seenNames = new Set<string | number>();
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
        const iconStyle = circleStyle(
          customColor || cssVar('stateOkBackground')
        );
        if (
          entry.name &&
          (typeof entry.value === 'string' || typeof entry.value === 'number')
        )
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
              value={Array.isArray(value) ? value.join(',') : value}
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
        if (
          entry.name &&
          (typeof entry.value === 'string' || typeof entry.value === 'number')
        )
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

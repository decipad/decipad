/** @jsxImportSource @emotion/react */
import { cssVar } from 'libs/ui/src/primitives';
import { MenuSeparator } from 'libs/ui/src/shared';
import { JellyBean } from 'libs/ui/src/shared/atoms/Jellybeans/Jellybeans';
import { FC } from 'react';
import { formatNumbersForCharts } from '../helpers';
import {
  chartToolTipStyle,
  circleStyle,
  contextStyle,
  quarterCircleStyle,
  seriesContainerStyle,
  seriesLabelStyle,
  tooltipLabelStyles,
  valueStyle,
} from './styles';
import {
  CustomToolTripProps,
  CustomToolTripPropsWithPayload,
  RechartPayloadProps,
  ScatterTooltipProps,
  TooltipAtomProps,
} from './types';

const TooltipAtom: FC<TooltipAtomProps> = ({
  iconStyle,
  name,
  value,
  context,
}) => {
  return (
    <div css={seriesContainerStyle}>
      <div css={seriesLabelStyle}>
        {
          <JellyBean
            text={name.toString()}
            backgroundColor="transparent"
            icon={<span css={iconStyle} />}
          />
        }
        <div css={valueStyle}>
          {typeof value === 'number' ? formatNumbersForCharts(value) : value}
        </div>
        {context && <div css={contextStyle}>{context}</div>}
      </div>
    </div>
  );
};

const filterSeenNames = (
  payload?: RechartPayloadProps
): NonNullable<RechartPayloadProps> => {
  const seenNames = new Set<string | number>();
  return (payload || []).filter((entry) => {
    if (!entry?.name) {
      return false;
    }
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

const PieTooltip: FC<CustomToolTripPropsWithPayload> = ({ total, payload }) => {
  return (
    <>
      {payload.map((entry, index) => {
        const { value, name, payload: payloadNest } = entry;

        const iconStyle = quarterCircleStyle(payloadNest.fill ?? '#CCC');
        if (name && value)
          return (
            <TooltipAtom
              key={`item-${name}-tooltip-${index}`}
              name={name}
              value={Array.isArray(value) ? value.join(',') : value}
              iconStyle={iconStyle}
              context={
                typeof value !== 'number' ? null : (
                  <p>
                    {new Intl.NumberFormat('en-US', {
                      style: 'percent',
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }).format(value / total)}
                  </p>
                )
              }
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

const TooltipLabel = ({ label }: { label: string }) => {
  return (
    <>
      <MenuSeparator />
      <div css={tooltipLabelStyles}>{label}</div>
    </>
  );
};

const ScatterLabel: FC<ScatterTooltipProps> = ({
  payload,
  labelColumnName,
}) => {
  if (!labelColumnName) {
    return;
  }
  const cuteLabel = payload[0]?.payload?.[labelColumnName];
  return cuteLabel && <TooltipLabel label={cuteLabel} />;
};

export const CustomTooltip = (props: Partial<CustomToolTripProps>) => {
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
        <>
          <PieTooltip type="Pie" {...props} />
          {label && <TooltipLabel label={label} />}
        </>
      ) : (
        <>
          <DefaultTooltip type={'Default'} payload={payload} />
          {label && <TooltipLabel label={label} />}
        </>
      )}
    </div>
  );
};

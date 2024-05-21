/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react';
import { p14Bold, p14Regular, p24Medium } from 'libs/ui/src/primitives';
import { MenuSeparator } from 'libs/ui/src/shared';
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

export const CustomTooltip = (opts) => {
  const { active, payload, label, labelColumnName, customColor } = opts;
  if (active && payload && payload.length) {
    const cuteLabel = payload[0]?.payload?.[labelColumnName];
    const theLabel = cuteLabel || label;
    const seenNames = new Set();

    const valueStyle = [p14Bold, { marginLeft: 50 }];
    return (
      <div css={chartToolTipStyle}>
        {payload
          // because this only exists in scatter charts
          .filter((p) => customColor || /^#[0-9A-F]{6}$/i.test(p.color))
          .filter((entry) => {
            if (seenNames.has(entry.name)) {
              return false;
            }
            seenNames.add(entry.name);
            return true;
          })
          .map((entry, index) => {
            const iconStyle = circleStyle(customColor || entry.color);
            return (
              <div key={`item-${index}`} css={seriesContainerStyle}>
                <div css={seriesLabelStyle}>
                  <div css={nameValueContainerStyle}>
                    <span css={iconStyle} />
                    <span css={nameStyle}>{entry.name}</span>
                  </div>
                  <span css={valueStyle}>
                    {formatNumbersForCharts(entry.value)}
                  </span>
                </div>
              </div>
            );
          })}
        {theLabel && (
          <>
            <MenuSeparator />
            <div css={p24Medium}>{theLabel}</div>
          </>
        )}
      </div>
    );
  }

  return null;
};

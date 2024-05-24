import { JellyBeans } from 'libs/ui/src/shared';
import { CSSProperties } from 'react';
import { legendStyles, quarterCircleStyle } from './styles';
import { RechartPayloadProps } from './types';

export const PieLegend = ({
  payload,
  wrapperStyle,
}: {
  payload: NonNullable<RechartPayloadProps>;
  wrapperStyle?: CSSProperties;
}) => {
  if (!Array.isArray(payload)) {
    return;
  }

  return (
    <div style={{ ...wrapperStyle, ...legendStyles }}>
      <JellyBeans
        beans={payload
          .filter((e) => e && e.value != null)
          .map((e) => {
            const { value, color } = e;
            const icon = color && (
              // eslint-disable-next-line decipad/css-prop-named-variable
              <span css={quarterCircleStyle(color || '#ccc')} />
            );

            return { text: value as string, icon };
          })}
      />
    </div>
  );
};

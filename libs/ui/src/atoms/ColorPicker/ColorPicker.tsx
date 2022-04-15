import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { Check } from '../../icons';
import { cssVar } from '../../primitives';

const styles = css({
  width: '27px', // 3px of border
  height: '27px',
  borderRadius: '50%',
});

const iconWrapperStyles = css({
  display: 'grid',
  placeItems: 'center',
  padding: '7px',
});

type ColorPickerProps = {
  readonly color: string;
  readonly border: string;
};

export const ColorPicker = ({
  color,
  border,
}: ColorPickerProps): ReturnType<FC> => {
  const [selected, setSelected] = useState(false);
  return (
    <div
      role="option"
      aria-selected={selected}
      onClick={() => setSelected((prev) => !prev)}
      css={[
        styles,
        {
          backgroundColor: color,
          border: `1px solid ${cssVar('backgroundColor')}`,
          boxShadow: `inset 0 0 0 1px ${border}`,
          ':hover, :focus': {
            boxShadow: `inset 0 0 0 1px ${border},  0 0 0 1px ${color}`,
          },
        },
        selected
          ? { boxShadow: `inset 0 0 0 1px ${border},  0 0 0 1px ${color}` }
          : {},
      ]}
    >
      <span css={iconWrapperStyles}>{selected ? <Check /> : ''}</span>
    </div>
  );
};

import { FC, useEffect, useRef } from 'react';
import { css } from '@emotion/react';
import { cssVar, p13Medium } from '../../primitives';

const inputOptionStyles = css(p13Medium, {
  marginTop: '2px',
  padding: '6px 6px 6px 8px',
  width: '100%',
  height: '32px',
  backgroundColor: cssVar('highlightColor'),
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
});

interface DropdownAddOptionProps {
  readonly show: boolean;
  readonly value: string;
  readonly setValue: (a: string) => void;
}

export const DropdownOption: FC<DropdownAddOptionProps> = ({
  show,
  value,
  setValue,
}) => {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (show) {
      ref.current?.focus();
    }
  }, [show]);

  return (
    <input
      ref={ref}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder="Type here"
      css={[
        inputOptionStyles,
        !show && {
          display: 'none',
        },
      ]}
    />
  );
};

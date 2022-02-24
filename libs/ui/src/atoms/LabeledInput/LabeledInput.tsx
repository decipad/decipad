import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { p12Regular } from '../../primitives';

interface LabeledInputProps {
  readonly children: ReactNode;
  readonly forId: string;
  readonly text: string;
}

const labelStyles = css(p12Regular, {
  paddingRight: '0.5rem',
  lineHeight: '1.5rem',
});

export const LabeledInput: FC<LabeledInputProps> = ({
  children,
  forId,
  text,
}) => {
  return (
    <div>
      <label css={labelStyles} htmlFor={forId}>
        {text}:
      </label>
      {children}
    </div>
  );
};

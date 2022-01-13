import { css } from '@emotion/react';
import { FC } from 'react';
import { cssVar, grey250, p14Regular, setCssVar } from '../../primitives';
import { noop } from '../../utils';

const inputStyles = css({
  ...p14Regular,
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),
  border: '1px solid',
  borderColor: grey250.rgb,
  padding: '12px',
  borderRadius: '6px',
  '&::placeholder': {
    ...setCssVar('currentTextColor', cssVar('weakTextColor')),
  },
});

export type AuthInputProps = {
  readonly placeholder: string;
  readonly value: string;
  readonly onChange?: (newValue: string, valid: boolean) => void;
  readonly type?: string;
};

export const AuthInput = ({
  placeholder,
  type = 'text',
  value,
  onChange = noop,
}: AuthInputProps): ReturnType<FC> => {
  return (
    <input
      css={inputStyles}
      placeholder={placeholder}
      value={value}
      type={type}
      onChange={(event) =>
        onChange(event.currentTarget.value, event.currentTarget.checkValidity())
      }
    />
  );
};

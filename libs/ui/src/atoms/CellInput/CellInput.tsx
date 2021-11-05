import { css } from '@emotion/react';
import { useRef, useEffect, FC } from 'react';
import { noop } from '../../utils';

const inputStyles = css({
  width: '100%',
  background: 'transparent',
  border: 0,
  ':focus': {
    // The user defines how it wants to present focus state, depending where this
    // input is used.
    outline: 0,
  },

  '::placeholder': {
    opacity: 0.5,
  },
});

const alwaysTrue = () => true;

export interface CellInputProps {
  readonly className?: string;
  readonly placeholder?: string;
  readonly value: string;
  readonly onChange?: (newValue: string) => void;
  readonly validate?: (value: string) => boolean;
}

/** Sort of coupled to tables. Once blurred, commits changes by calling onChange */
export const CellInput = ({
  className,
  placeholder,
  value,
  onChange = noop,
  validate = alwaysTrue,
}: CellInputProps): ReturnType<FC> => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.value = value;
    }
  }, [value]);

  const submit = () => {
    const newValue = inputRef.current?.value;

    if (newValue == null) return;

    if (validate(newValue)) {
      onChange(newValue);
    } else if (inputRef.current) {
      inputRef.current.value = '';
      onChange('');
    }
  };

  return (
    <input
      css={inputStyles}
      ref={inputRef}
      className={className}
      defaultValue={value}
      onBlur={submit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          submit();
        }
      }}
      placeholder={placeholder}
    />
  );
};

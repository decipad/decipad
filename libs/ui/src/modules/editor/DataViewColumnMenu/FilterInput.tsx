import { css } from '@emotion/react';
import { FC, useRef } from 'react';
import { MenuItem } from '../../../shared';
import { cssVar, p12Medium, p13Medium } from '../../../primitives';
import { menu } from '../../../styles';
import { noop } from '@decipad/utils';

const buttonStyles = css(p12Medium, {
  ':disabled': {
    color: cssVar('textDisabled'),
    cursor: 'not-allowed',
  },
  ':hover, :focus': {
    background: cssVar('backgroundHeavy'),
  },

  borderRadius: '6px',
  margin: '2px',
  padding: '4px 8px',
});

const menuItemStyles = css({
  background: cssVar('backgroundMain'),
  border: `1px solid ${cssVar('borderSubdued')}`,
  borderRadius: '6px',
  ':hover, :focus-within': {
    borderColor: `${cssVar('borderSubdued')}`,
  },

  display: 'flex',

  margin: `calc(-1 * ${menu.itemPadding})`,
});

const inputStyles = css(p13Medium, {
  ':focus-within': {},
  background: cssVar('backgroundDefault'),
  borderRadius: '6px',
  padding: '6px 10px',
});

interface FilterInputProps {
  readonly value?: number | string | undefined;
  readonly onSelect?: (value: number | undefined) => void;
  readonly placeholder?: string;
  readonly inputType?: 'number' | 'date' | undefined;
  readonly onChange?: (value: string | undefined) => void;
}

export const FilterInput: FC<FilterInputProps> = ({
  value,
  placeholder = '',
  inputType = undefined,
  onChange = noop,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <MenuItem onFocus={() => inputRef.current?.focus()}>
      <div css={menuItemStyles}>
        <input
          css={inputStyles}
          value={value}
          onClick={(e) => {
            // Prevent propagation to the MenuItem which will try to select itself
            // as an option and close the dropdown
            e.stopPropagation();
          }}
          ref={inputRef}
          onMouseLeave={() => inputRef.current?.focus()}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' && e.key !== 'Escape') {
              // Prevent propagation to the MenuItem which can lead to focus/blur
              // state changes that will mess up the user writing experience.
              e.stopPropagation();
            }
          }}
          placeholder={placeholder}
          type={inputType}
          onChange={(e) => onChange(e.target.value)}
        />

        <button css={buttonStyles} onClick={() => onChange(undefined)}>
          Clear
        </button>
      </div>
    </MenuItem>
  );
};

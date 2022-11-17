import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { cssVar, p14Medium } from '../../primitives';

const wrapper = css({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  padding: '6px',
  justifyContent: 'space-between',
  ':hover': {
    backgroundColor: cssVar('highlightColor'),
    borderRadius: '6px',
  },
});

const textStyles = css(p14Medium, {
  textAlign: 'start',
});

export interface SelectItemProps {
  readonly item: string;
  readonly focused: boolean;
  readonly children?: ReactNode;
  readonly icon?: ReactNode;
}

/*
 * SelectItem is a component used in SelectMenu to display a "Select" menu of options
 * This is used through parts of the application that need a dropdown in order to be
 * consist in design everywhere
 */
export const SelectItem: FC<SelectItemProps> = ({
  item,
  icon,
  children,
  focused = false,
}) => {
  return (
    <div
      css={[
        wrapper,
        focused && {
          backgroundColor: cssVar('highlightColor'),
          borderRadius: '6px',
        },
      ]}
    >
      <div css={{ display: 'flex', gap: '4px' }}>
        <div css={{ width: 16, height: 16 }}>{icon}</div>
        <div css={textStyles}>{item}</div>
      </div>
      {children}
    </div>
  );
};

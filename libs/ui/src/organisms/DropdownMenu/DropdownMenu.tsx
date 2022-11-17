import { css } from '@emotion/react';
import { FC } from 'react';
import { SelectItem } from '../../atoms';
import { Plus } from '../../icons';
import { cssVar, mediumShadow } from '../../primitives';

const styles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  overflowX: 'hidden',
  top: '26px',
  left: 0,
  userSelect: 'none',

  backgroundColor: cssVar('backgroundColor'),
  border: `1px solid ${cssVar('strongHighlightColor')}`,
  borderRadius: '12px',
  boxShadow: `0px 3px 24px -4px ${mediumShadow.rgba}`,
  position: 'absolute',
  width: '280px',
  boxSizing: 'border-box',
  zIndex: 2,
  padding: '6px',
});

export const DropdownMenu: FC = () => {
  return (
    <div css={styles}>
      <SelectItem item="Hello World" icon={<Plus />} focused={false} />
      <SelectItem item="Hello World" icon={<Plus />} focused={false} />
      <SelectItem item="Hello World" icon={<Plus />} focused={false} />
    </div>
  );
};

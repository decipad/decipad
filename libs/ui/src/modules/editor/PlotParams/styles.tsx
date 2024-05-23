import { css } from '@emotion/react';
import { cssVar } from 'libs/ui/src/primitives';

export const wrapperContainerStyles = css({
  marginBottom: '20px',
});

export const buttonStyles = css({
  borderRadius: '6px',
  border: `1px solid ${cssVar('borderSubdued')}`,
  backgroundColor: cssVar('backgroundSubdued'),

  ':hover, :focus': {
    backgroundColor: cssVar('backgroundHeavy'),
  },
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  padding: '4px',
});

export const iconStyles = css({
  width: '12px',
});

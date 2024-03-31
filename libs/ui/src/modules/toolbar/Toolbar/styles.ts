import styled from '@emotion/styled';
import { code, cssVar } from '../../../primitives';

export const ToolbarWrapper = styled.div({
  position: 'fixed',
  zIndex: '999',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  top: 0,
  left: 0,
  right: 0,
  height: '40px',
  padding: '0 16px',
  width: '100%',
  background: cssVar('backgroundMain'),
  borderBottom: `1px solid ${cssVar('borderSubdued')}`,
});

export const ToolbarTitle = styled.span(code, {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  color: cssVar('textHeavy'),
});

export const ToolbarIcon = styled.div({
  display: 'grid',
  height: '20px',
  width: '20px',

  '& > svg': {
    width: '20px',
    height: '20px',

    '& > path': {
      fill: cssVar('textHeavy'),
    },
  },
});

export const Tools = styled.div({
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
});

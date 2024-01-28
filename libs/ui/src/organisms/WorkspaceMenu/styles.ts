import styled from '@emotion/styled';
import { deciOverflowYStyles } from '../../styles/scrollbars';
import { cssVar, p14Medium } from '../../primitives';

export const MenuWrapper = styled.div(
  {
    backgroundColor: cssVar('backgroundMain'),
    borderRadius: 12,
    border: `1px solid ${cssVar('borderSubdued')}`,
    display: 'flex',
    flexDirection: 'column',
    maxHeight: 480,
    width: '100%',
    padding: 8,
  },
  deciOverflowYStyles
);

export const MenuHeader = styled.p(p14Medium, {
  margin: 0,
  padding: 8,
  color: cssVar('textSubdued'),
});

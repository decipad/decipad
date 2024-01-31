import styled from '@emotion/styled';
import { cssVar, p14Medium } from '../../../primitives';

export const Button = styled.button(p14Medium, {
  width: '100%',
  padding: '8px 12px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: cssVar('backgroundSubdued'),
  border: 'none',
  outline: 'none',
  cursor: 'pointer',
  borderRadius: '8px',
});

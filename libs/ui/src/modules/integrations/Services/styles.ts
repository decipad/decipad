import styled from '@emotion/styled';
import { cssVar, p15Medium } from '../../../primitives';

export const Wrapper = styled.div({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  gap: '16px',
});

export const Title = styled.p(p15Medium, {
  color: cssVar('textHeavy'),
});

import styled from '@emotion/styled';
import { p14Medium } from 'libs/ui/src/primitives';

export const ItemWrapper = styled.div({
  display: 'grid',
  justifyItems: 'flex-start',
  alignItems: 'center',
  gridTemplateColumns: '24px auto',
  padding: 4,
  borderRadius: 8,
  border: '1px solid green',
});

export const IconWrapper = styled.div({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 24,
  height: 24,
  padding: 2,
});

export const TextWrapper = styled.div(p14Medium, {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: 4,
});

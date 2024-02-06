import styled from '@emotion/styled';
import { p15Medium } from 'libs/ui/src/primitives';

export const Container = styled.div({
  width: '100%',
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
});

export const ItemWrapper = styled.div({
  width: '100%',
  display: 'grid',
  justifyItems: 'flex-start',
  alignItems: 'center',
  gridTemplateColumns: '24px auto',
  padding: 6,
  gap: 2,
});

export const IconWrapper = styled.div({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 24,
  height: 24,
  padding: 3,
});

export const TextWrapper = styled.span(p15Medium, {
  lineHeight: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: 4,
  color: 'inherit',
  // some things about our font are just weird, you can't fix that
  paddingTop: 0.5,
});

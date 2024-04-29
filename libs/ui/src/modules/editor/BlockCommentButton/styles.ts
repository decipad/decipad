import styled from '@emotion/styled';

export const Wrapper = styled.div({
  position: 'relative',

  '&:hover button': {
    opacity: 1,
  },
});

export const Button = styled.button({
  position: 'absolute',
  top: 0,
  right: -48,
  border: '1px solid red',
  height: 24,
  width: 24,
  opacity: 0,
});

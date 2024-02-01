import styled from '@emotion/styled';

export const Container = styled.div({
  width: '100%',
});

export const Item = styled.button({
  width: '100%',

  cursor: 'pointer',
  border: '1px solid red',
  padding: '8px',
  borderRadius: 12,
  transition: 'background-color 150ms ease-out',
  '&:hover, &:focus': {
    backgroundColor: 'var(--backgroundSubdued)',
  },
  '&:active': {
    backgroundColor: 'var(--backgroundDefault)',
  },
  '&:focus-visible': {
    boxShadow: '0 0 0 2px var(--focusOutline)',
  },
});

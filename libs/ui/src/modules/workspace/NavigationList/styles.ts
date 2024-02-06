import styled from '@emotion/styled';

export const List = styled.ul({
  display: 'flex',
  flexDirection: 'column',
  listStyle: 'none',
  margin: 0,
  padding: 0,
  gap: 4,
});

export const Item = styled.li({
  display: 'flex',
  margin: 0,
  padding: 0,

  '& > a': {
    width: '100%',
    display: 'flex',
  },
});

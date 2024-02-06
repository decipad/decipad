import styled from '@emotion/styled';

type ListProps = {
  level: number;
};

export const List = styled.ul<ListProps>((props) => [
  {
    display: 'flex',
    flexDirection: 'column',
    listStyle: 'none',
    margin: 0,
    padding: 0,
    paddingLeft: props.level * 24,
    gap: 2,
  },
]);

export const Item = styled.li({
  display: 'flex',
  margin: 0,
  padding: 0,
});

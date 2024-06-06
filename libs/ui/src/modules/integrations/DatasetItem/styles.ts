import styled from '@emotion/styled';

export const Wrapper = styled.div({
  display: 'flex',
  justifyContent: 'space-between',

  div: {
    width: '100%',
    display: 'flex',
    justifyContent: 'end',
  },

  span: {
    display: 'block',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
    maxWidth: '360px',
  },

  svg: {
    width: '16px',
    height: '16px',
  },
});

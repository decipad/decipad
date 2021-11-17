import { css } from '@emotion/react';

const styles = css({
  color: 'red',
});

export const NotFoundComponent = (props: { what: string }) => {
  return <span css={styles}>{props.what} not found</span>;
};

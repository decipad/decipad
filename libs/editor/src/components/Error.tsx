import { css } from '@emotion/react';

const styles = css({
  color: '#fff',
  backgroundColor: '#f55',
});

export function Error({ message }: { message: string }) {
  return <div css={styles}>{message}</div>;
}

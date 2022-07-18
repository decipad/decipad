import { css } from '@emotion/react';
import { ReactNode } from 'react';

const styles = css({ fontWeight: 600 });

interface BoldProps {
  readonly children: ReactNode;
}
export const Bold = ({ children }: BoldProps): ReturnType<React.FC> => {
  return <span css={styles}>{children}</span>;
};

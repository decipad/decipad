import { css } from '@emotion/react';
import { ReactNode } from 'react';

const styles = css({
  padding: '0 24px',
});

const notebookStyles = css({
  paddingTop: '24px',
});

interface EmbedPageProps {
  readonly notebook: ReactNode;
}

export const EmbedPage: React.FC<EmbedPageProps> = ({ notebook }) => {
  return (
    <article css={styles}>
      <main css={notebookStyles}>{notebook}</main>
    </article>
  );
};

import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { smallestDesktop } from '../../primitives';
import { editorLayout } from '../../styles';

const styles = css({
  padding: '0 32px',
  display: 'grid',
  gridTemplateColumns: '100%',
});

const mediumScreenQuery = `@media (min-width: ${smallestDesktop.portrait.width}px)`;

const notebookStyles = css({
  order: 2,

  [mediumScreenQuery]: {
    paddingTop: '136px',
  },
  paddingTop: '72px',
  paddingBottom: '200px',

  display: 'grid',
  gridTemplateColumns: `minmax(100%, ${editorLayout.wideBlockWidth}px)`,
  justifyContent: 'center',
});

interface NotebookPageProps {
  readonly topbar?: ReactNode;
  readonly notebookIcon: ReactNode;
  readonly notebook: ReactNode;
  readonly warning?: string | false;
}

export const NotebookPage: React.FC<NotebookPageProps> = ({
  topbar,
  notebookIcon,
  notebook,
}) => {
  return (
    <article css={styles}>
      <main css={notebookStyles}>
        {notebookIcon}
        {notebook}
      </main>
      {topbar && <header>{topbar}</header>}
    </article>
  );
};

import { css } from '@emotion/react';
import { ReactNode, useEffect, useRef } from 'react';
import { regularBorder } from '../../organisms/Table/Table';
import { cssVar, mobileQuery, smallScreenQuery } from '../../primitives';
import { editorLayout } from '../../styles';

const styles = css({
  display: 'grid',
  gridTemplateColumns: '100%',
  alignContent: 'start',

  [mobileQuery]: {
    padding: '0 24px',
  },
});

const notebookStyles = css({
  order: 2,

  paddingTop: '72px',
  paddingBottom: '200px',

  display: 'grid',
  gridTemplateColumns: `minmax(100%, ${editorLayout.wideBlockWidth}px)`,
  justifyContent: 'center',
  [smallScreenQuery]: {
    paddingTop: '24px',
  },
});

const headerStyles = css({
  zIndex: 2,
  padding: '0 32px',
  borderBottom: regularBorder,
  position: 'fixed',
  width: '100vw',
  backgroundColor: cssVar('backgroundColor'),
  [smallScreenQuery]: {
    margin: '0 -24px',
  },
});

interface NotebookPageProps {
  readonly topbar?: ReactNode;
  readonly notebookIcon: ReactNode;
  readonly notebook: ReactNode;
}

export const NotebookPage: React.FC<NotebookPageProps> = ({
  topbar,
  notebookIcon,
  notebook,
}) => {
  const scrollToRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleHashChange = () => {
      const { hash } = window.location;
      if (hash && scrollToRef.current) {
        const targetElement = document.querySelector(hash);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return (
    <article css={styles}>
      <main css={notebookStyles} ref={scrollToRef}>
        {notebookIcon}
        {notebook}
      </main>
      {topbar && <header css={headerStyles}>{topbar}</header>}
    </article>
  );
};

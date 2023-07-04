import { css } from '@emotion/react';
import { ReactNode, useEffect, useRef } from 'react';
import { cssVar, smallScreenQuery } from '../../primitives';

const layoutAppContainerStyles = css({
  width: '100%',
  height: '100vh',

  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
});

const layoutEditorAndSidebarContainerStyles = css({
  order: 2,

  paddingTop: '72px',
  paddingBottom: '200px',

  width: '100%',
  height: '100%',
  display: 'flex',

  [smallScreenQuery]: {
    paddingTop: 24,
    paddingBottom: 65,
  },
});

const layoutHeaderContainerStyles = css({
  width: '100%',
  height: 120,
  position: 'sticky',
  padding: '0 32px',
  backgroundColor: cssVar('highlightColor'),
});

interface NotebookPageProps {
  readonly notebookIcon: ReactNode;
  readonly notebook: ReactNode;
  readonly topbar?: ReactNode;
  readonly sidebar?: ReactNode;
}

export const NotebookPage: React.FC<NotebookPageProps> = ({
  topbar,
  notebookIcon,
  notebook,
  sidebar,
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
    <article css={layoutAppContainerStyles}>
      <main css={layoutEditorAndSidebarContainerStyles} ref={scrollToRef}>
        {notebookIcon}
        {notebook}
        {sidebar}
      </main>
      {topbar && <header css={layoutHeaderContainerStyles}>{topbar}</header>}
    </article>
  );
};

/* eslint decipad/css-prop-named-variable: 0 */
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

  paddingBottom: '200px',

  width: '100%',
  display: 'flex',
  justifyContent: 'flex-end',
  backgroundColor: cssVar('highlightColor'),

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

const layoutNotebookContainerStyles = css({
  paddingTop: 64,
  minWidth: 760,
  maxWidth: 1066,
  overflowY: 'auto',
  borderRadius: 16,
  backgroundColor: cssVar('backgroundColor'),
  'div[role="textbox"]': {
    overflow: 'scroll',
  },
});

interface NotebookPageProps {
  readonly notebookIcon: ReactNode;
  readonly notebook: ReactNode;
  readonly topbar?: ReactNode;
  readonly sidebar?: ReactNode;
  readonly sidebarOpen: boolean;
}

export const NotebookPage: React.FC<NotebookPageProps> = ({
  topbar,
  notebookIcon,
  notebook,
  sidebar,
  sidebarOpen,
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
    <div css={layoutAppContainerStyles}>
      <main
        css={[
          layoutEditorAndSidebarContainerStyles,
          !sidebarOpen && { paddingRight: 300 },
        ]}
        ref={scrollToRef}
      >
        <article css={layoutNotebookContainerStyles}>
          {notebookIcon}
          {notebook}
        </article>
        {sidebar && <aside>{sidebar}</aside>}
      </main>
      {topbar && <header css={layoutHeaderContainerStyles}>{topbar}</header>}
    </div>
  );
};

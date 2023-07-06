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

  width: '100%',
  height: '100vh',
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
  paddingBottom: '200px',
  //  maxWidth: smallestDesktop.landscape.width,
  paddingTop: 64,
  borderRadius: 16,
  backgroundColor: cssVar('backgroundColor'),
});

const layoutArticleWrapperStyles = css({
  margin: '0 24px',
  width: '100%',
  overflowY: 'auto',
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
      <main css={[layoutEditorAndSidebarContainerStyles]} ref={scrollToRef}>
        <div css={layoutArticleWrapperStyles}>
          <article css={layoutNotebookContainerStyles}>
            {notebookIcon}
            {notebook}
          </article>
        </div>

        {sidebar && (
          <aside
            css={css(
              {
                display: 'flex',
                justifyContent: 'flex-end',
                overflowY: 'auto',
                minWidth: 0,
                transition:
                  'min-width 300ms ease-in-out, padding 0ms linear 300ms',
              },
              sidebarOpen && {
                minWidth: 300,
              }
            )}
          >
            {sidebar}
          </aside>
        )}
      </main>
      {topbar && <header css={layoutHeaderContainerStyles}>{topbar}</header>}
    </div>
  );
};

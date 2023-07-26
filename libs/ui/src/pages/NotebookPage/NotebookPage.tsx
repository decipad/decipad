/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  cssVar,
  cssVarName,
  mediumShadow,
  setCssVar,
  shortAnimationDuration,
  smallScreenQuery,
  tabletScreenQuery,
} from '../../primitives';
import { deciOverflowYStyles } from '../../styles/scrollbars';

// needed for screenshot testing
const isE2E = 'navigator' in globalThis && navigator.webdriver;

const layoutAppContainerStyles = css(
  {
    width: '100%',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  !isE2E && { height: '100vh' }
);

const layoutEditorAndSidebarContainerStyles = css(
  {
    order: 2,

    width: '100%',
    display: 'flex',
    justifyContent: 'flex-end',
    backgroundColor: cssVar('highlightColor'),

    [smallScreenQuery]: {
      paddingTop: 0,
      paddingBottom: 65,
    },
  },
  !isE2E && { height: '100vh' }
);

const layoutHeaderContainerStyles = css({
  width: '100%',
  position: 'sticky',
  padding: '0 32px',
  backgroundColor: cssVar('highlightColor'),
});

const layoutNotebookFixedHeightContainerStyles = css(
  {
    borderRadius: 16,
    backgroundColor: cssVar('backgroundColor'),
  },
  !isE2E && { height: 'calc(100vh - 75px)' }
);

const layoutNotebookScrollerStyles = css(
  {
    overflowX: 'hidden',
    width: '100%',
    paddingBottom: '200px',
    paddingTop: 64,
  },
  !isE2E && { height: '100%' },
  deciOverflowYStyles
);

const layoutArticleWrapperStyles = css({
  margin: '0 24px',
  width: '100%',
  [smallScreenQuery]: {
    backgroundColor: cssVar('backgroundColor'),
    margin: 0,
    padding: '0 24px',
    borderRadius: 16,
  },
});

const layoutAsideStyles = css(
  {
    display: 'flex',
    justifyContent: 'flex-end',
    overflowY: 'auto',
    minWidth: 0,
    transition: `min-width ${shortAnimationDuration} ease-in-out, padding 0ms linear ${shortAnimationDuration}`,
  },
  layoutNotebookFixedHeightContainerStyles,
  isE2E && { height: 'unset' },
  { borderTopRightRadius: 0, borderBottomRightRadius: 0 }
);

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
  const articleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleHashChange = () => {
      const { hash } = window.location;
      if (hash && scrollToRef.current) {
        const targetElement = document.querySelector(hash);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
          window.history.pushState(null, '', ' ');
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const [editorWidth, setEditorWidth] = useState(
    setCssVar('editorWidth', '100vw')
  );
  useEffect(() => {
    // const refWidth = articleRef.current?.offsetWidth;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const refWidth = entry.contentRect.width;
        setEditorWidth(setCssVar('editorWidth', `${refWidth.toString()}px`));
        const root = document.documentElement;
        root.style.setProperty(cssVarName('editorWidth'), `${refWidth}px`);
      }
    });

    if (articleRef.current) {
      resizeObserver.observe(articleRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  const overflowingDiv = useRef<HTMLDivElement>(null);
  const animationSpeedRef = useRef<number>(0);

  const animationRef = useRef<ReturnType<
    typeof window.requestAnimationFrame
  > | null>(null);

  function AnimateScroll() {
    if (!overflowingDiv.current) return;

    overflowingDiv.current.scrollBy(0, animationSpeedRef.current);

    if (animationRef.current) {
      animationRef.current = window.requestAnimationFrame(AnimateScroll);
    }
  }

  return (
    <div css={layoutAppContainerStyles}>
      <main css={layoutEditorAndSidebarContainerStyles} ref={scrollToRef}>
        <div css={layoutArticleWrapperStyles}>
          <article
            ref={articleRef}
            css={layoutNotebookFixedHeightContainerStyles}
            onDragEnd={() => {
              animationRef.current = null;
            }}
            onDragOver={(e) => {
              const div = overflowingDiv.current!;

              const top = div.offsetTop;
              const bottom = div.offsetTop + div.offsetHeight;

              if (e.clientY >= top && e.clientY <= top + 200) {
                animationSpeedRef.current = 400 * (1 / (top - e.clientY));
                if (!animationRef.current) {
                  animationRef.current =
                    window.requestAnimationFrame(AnimateScroll);
                }
              } else if (e.clientY <= bottom && e.clientY >= bottom - 200) {
                animationSpeedRef.current = 400 * (1 / (bottom - e.clientY));
                if (!animationRef.current) {
                  animationRef.current =
                    window.requestAnimationFrame(AnimateScroll);
                }
              } else {
                animationRef.current = null;
              }
            }}
          >
            <div
              css={css(layoutNotebookScrollerStyles, editorWidth)}
              ref={overflowingDiv}
            >
              {notebookIcon}
              {notebook}
            </div>
          </article>
        </div>

        {sidebar && (
          <aside
            css={[
              layoutAsideStyles,
              sidebarOpen && {
                minWidth: 300,
              },
              {
                [smallScreenQuery]: {
                  display: 'none',
                },
                [tabletScreenQuery]: {
                  position: 'fixed',
                  border: `solid 1px ${cssVar('aiPanelBorderColor')}`,
                  boxShadow: `0px 2px 24px -4px ${mediumShadow.rgba}`,
                  zIndex: 9,
                },
              },
            ]}
          >
            {sidebar}
          </aside>
        )}
      </main>
      {topbar && <header css={layoutHeaderContainerStyles}>{topbar}</header>}
    </div>
  );
};

/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { ReactNode, useEffect, useRef } from 'react';
import { mobileQuery, smallScreenQuery } from '../../primitives';
import { editorLayout } from '../../styles';

const styles = css({
  padding: '0 32px',
  display: 'grid',
  gridTemplateColumns: '100%',
  alignContent: 'start',

  [mobileQuery]: {
    padding: '0 24px',
  },
});

const stylesEmebed = css({
  padding: '0px',
});

const notebookStylesEmbed = css({
  paddingTop: '0px',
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
  [smallScreenQuery]: {
    margin: '0 -4px',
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

  const embed = true;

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
    <article css={embed ? stylesEmebed : styles}>
      <main css={embed ? notebookStylesEmbed : notebookStyles} ref={scrollTo}>
        {notebookIcon}
        {notebook}
      </main>
      {topbar && !embed && <header css={headerStyles}>{topbar}</header>}
      {embed && (
        <div
          style={{
            position: 'fixed',
            bottom: '0',
            width: '100%',
            height: '50px',
            backgroundColor: '#f5f5f5',
            textAlign: 'center',
            zIndex: 999,
          }}
        >
          <div
            style={{
              lineHeight: '50px',
              fontWeight: 'bold',
              color: '#333',
            }}
          >
            Super Cool Embed
          </div>
        </div>
      )}
    </article>
  );
};

/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { ReactNode, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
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

const notebookStyles = (isEmbed: boolean) => ({
  order: 2,

  paddingTop: '72px',
  paddingBottom: isEmbed ? '0px' : '200px',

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

  const [searchParams] = useSearchParams();
  const isEmbed = searchParams.get('embed') === 'true';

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
      <main css={notebookStyles(isEmbed)} ref={scrollToRef}>
        {!isEmbed && notebookIcon}
        {notebook}
      </main>
      {topbar && <header css={headerStyles}>{topbar}</header>}
    </article>
  );
};

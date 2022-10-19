import { css } from '@emotion/react';
import { ReactNode, useContext } from 'react';
import { grey100, smallestMobile } from '../../primitives';
import { editorLayout } from '../../styles';
import { MoreArtsThing } from './MoreArtsThing';
import { OverrideWritableContext } from '@decipad/react-contexts';

const smallestScreenQuery = `@media (max-width: ${smallestMobile.landscape.width}px)`;

const styles = css({
  position: 'relative',
  padding: '0 32px',
  display: 'grid',
  gridTemplateColumns: '100%',
  alignContent: 'start',

  [smallestScreenQuery]: {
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
  [smallestScreenQuery]: {
    paddingTop: '24px',
  },
});

const headerStyles = css({
  [smallestScreenQuery]: {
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
  const { overrideWritable } = useContext(OverrideWritableContext);

  return (
    <article css={styles}>
      <main css={notebookStyles}>
        {notebookIcon}
        {notebook}
        {!overrideWritable && (
          <div
            css={{
              display: 'flex',
              justifyContent: 'center',
              backgroundColor: grey100.rgb,
              paddingTop: '48px',
              paddingBottom: '69px',
              margin: '0 -69px -120px',
            }}
          >
            <MoreArtsThing css={{ marginLeft: '-32px' }} />
          </div>
        )}
      </main>
      {topbar && <header css={headerStyles}>{topbar}</header>}
    </article>
  );
};

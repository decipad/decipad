import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { Callout } from '../../atoms';
import { editorLayout } from '../../styles';

const styles = css({
  padding: '0 32px',
  display: 'grid',
  gridTemplateColumns: '100%',
});

const notebookStyles = css({
  order: 2,

  paddingTop: '72px',
  paddingBottom: '200px',

  display: 'grid',
  gridTemplateColumns: `minmax(100%, ${editorLayout.wideBlockWidth}px)`,
  justifyContent: 'center',
});

const warningStyles = css({
  justifyContent: 'center',
  display: 'grid',
  gridTemplateColumns: `minmax(100%, ${editorLayout.wideBlockWidth}px)`,
});

interface NotebookPageProps {
  readonly topbar?: ReactNode;
  readonly notebookIcon: ReactNode;
  readonly notebook: ReactNode;
  readonly warning?: string | false;
}

export const NotebookPage: React.FC<NotebookPageProps> = ({
  topbar,
  warning,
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
      {warning && (
        <div css={warningStyles}>
          <Callout icon="AnnotationWarning" color="Perfume">
            {warning}
          </Callout>
        </div>
      )}
    </article>
  );
};

import { DocSyncEditor } from '@decipad/docsync';
import { Notebook as NotebookEditor } from '@decipad/notebook';
import { RemoteComputer } from '@decipad/remote-computer';
import { FC, useEffect } from 'react';
import { useNotebookStateAndActions } from './hooks';
import { useNotebookTitleChange, useSetWorkspaceQuota } from './Editor.helpers';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import { EditorStylesContext } from '@decipad/react-contexts';
import { Helmet } from 'react-helmet';
import { EditorIcon, GlobalThemeStyles } from '@decipad/ui';

export interface EditorProps {
  readonly notebookId: string;
  readonly docsync: DocSyncEditor | undefined;
  readonly setDocsync: (docsync: DocSyncEditor) => void;
  readonly setComputer: (computer: RemoteComputer) => void;
  readonly setError: (error: Error | undefined) => void;
}

/**
 * Entire Editor Wrapper.
 *
 * Responsible for loading all backend data it needs.
 */
const AppEditor: FC<EditorProps> = ({
  notebookId,
  docsync,
  setDocsync,
  setComputer,
  setError,
}) => {
  const actions = useNotebookStateAndActions({
    notebookId,
    docsync,
  });

  useEffect(() => {
    if (actions.error) {
      setError(actions.error);
    }
  }, [actions.error, setError]);
  useSetWorkspaceQuota(actions.notebook?.workspace);

  const onNotebookTitleChange = useNotebookTitleChange(
    actions.notebook?.id ?? 'New Notebook'
  );
  const { embed: _embed } = useRouteParams(notebooks({}).notebook);
  const isEmbed = Boolean(_embed);

  const pageTitle = `${actions.notebook?.name ?? 'New Notebook'} | Decipad`;

  useEffect(() => {
    // ugly hack to update the document title
    const intv = setInterval(() => {
      document.title = pageTitle;
    }, 1000);

    return () => clearInterval(intv);
  }, [pageTitle]);

  return (
    <EditorStylesContext.Provider value={{ color: actions.iconColor }}>
      <Helmet title={pageTitle}>
        <meta property="og:title" content={pageTitle} />
      </Helmet>
      <GlobalThemeStyles color={actions.iconColor} />
      {!isEmbed && (
        <EditorIcon
          icon={actions.icon ?? 'Deci'}
          color={actions.iconColor}
          onChangeIcon={actions.updateIcon}
          onChangeColor={actions.updateIconColor}
        />
      )}
      <NotebookEditor
        secret={undefined}
        notebookId={notebookId}
        onNotebookTitleChange={onNotebookTitleChange}
        onDocsync={setDocsync}
        onComputer={setComputer}
        notebookMetaLoaded={actions.notebook != null}
        workspaceId={actions.notebook?.workspace?.id ?? ''}
        readOnly={actions.isReadOnly}
        connectionParams={actions.connectionParams}
        initialState={actions.initialState}
        getAttachmentForm={actions.getAttachmentForm}
        onAttached={actions.onAttached}
      />
    </EditorStylesContext.Provider>
  );
};

export default AppEditor;

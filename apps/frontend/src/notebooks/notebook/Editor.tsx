import { DocSyncEditor } from '@decipad/docsync';
import { Notebook as NotebookEditor } from '@decipad/notebook';
import { RemoteComputer } from '@decipad/remote-computer';
import { FC, useEffect, useRef, useState } from 'react';
import { useNotebookStateAndActions } from './hooks';
import { useNotebookTitleChange, useSetWorkspaceQuota } from './Editor.helpers';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import {
  EditorStylesContext,
  ExternalDataSourcesContextProvider,
} from '@decipad/react-contexts';
import { EditorIcon, GlobalThemeStyles } from '@decipad/ui';
import { Frame } from '../../meta';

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

  const { onNotebookTitleChange, currentTitle } = useNotebookTitleChange(
    notebookId,
    actions.notebook?.name
  );
  const { embed: _embed } = useRouteParams(notebooks({}).notebook);
  const isEmbed = Boolean(_embed);

  const [pageTitle, setPageTitle] = useState<string>(
    actions.notebook?.name ?? 'New Notebook'
  );

  const intervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    // set an interval to update the title
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      setPageTitle(actions.notebook?.name ?? 'New Notebook');
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [actions.notebook?.name]);

  return (
    <Frame
      Heading="h1"
      suspenseFallback={null}
      title={currentTitle ?? 'New Notebook'}
    >
      <ExternalDataSourcesContextProvider provider={actions.externalData}>
        <EditorStylesContext.Provider value={{ color: actions.iconColor }}>
          <GlobalThemeStyles color={actions.iconColor} />
          {!isEmbed && (
            <EditorIcon
              icon={actions.icon ?? 'Deci'}
              color={actions.iconColor}
              onChangeIcon={actions.updateIcon}
              onChangeColor={actions.updateIconColor}
              readOnly={actions.isReadOnly}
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
      </ExternalDataSourcesContextProvider>
    </Frame>
  );
};

export default AppEditor;

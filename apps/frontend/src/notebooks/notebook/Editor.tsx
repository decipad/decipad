import type { DocSyncEditor } from '@decipad/docsync';
import { Notebook as NotebookEditor } from '@decipad/notebook';
import type { RemoteComputer } from '@decipad/remote-computer';
import type { FC } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNotebookStateAndActions } from './hooks';
import { useNotebookTitleChange, useSetWorkspaceQuota } from './Editor.helpers';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import {
  EditorStylesContext,
  ExternalDataSourcesContextProvider,
  useAnnotations,
} from '@decipad/react-contexts';
import { EditorIcon, GlobalThemeStyles } from '@decipad/ui';
import { Frame } from '../../meta';
import { useScenarioNavigate } from '@decipad/ui';
import stringify from 'json-stringify-safe';
import { UpsertSuggestion } from '@decipad/backendtypes';

export interface EditorProps {
  readonly notebookId: string;
  readonly docsync: DocSyncEditor | undefined;
  readonly setDocsync: (docsync: DocSyncEditor) => void;
  readonly setComputer: (computer: RemoteComputer) => void;
  readonly setError: (error: Error | undefined) => void;
}

const useAnnotations_ = () => {
  const { responseListener, connection } = useAnnotations();
  const [scenario] = useScenarioNavigate();
  const [pendingMessage, setPendingMessage] = useState<UpsertSuggestion>();

  // Receive messages
  useEffect(() => {
    const subscription = responseListener.subscribe((message) => {
      switch (message.type) {
        case 'upsert_suggestion': {
          console.log('upsert_suggestion', message);
          break;
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [responseListener]);

  useEffect(() => {
    if (pendingMessage == null) {
      return;
    }
    connection?.send(stringify(pendingMessage));
    setPendingMessage(undefined);
  }, [pendingMessage]);

  // I have no idea why I have to do this, but for some reason scenario doesn't get
  // updated inside sendMessage even when you put it in the dependency array.
  const scenarioRef = useRef(scenario);
  useEffect(() => {
    scenarioRef.current = scenario;
  }, [scenario]);

  const sendMessage = useCallback(
    (message: { value: string; blockId: string }) => {
      if (!scenarioRef.current) {
        return;
      }
      setPendingMessage({
        type: 'upsert_suggestion',
        payload: { ...message, scenarioId: scenarioRef.current },
      });
    },
    [scenarioRef]
  );

  return {
    sendMessage,
  };
};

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

  const { onNotebookTitleChange } = useNotebookTitleChange(
    notebookId,
    actions.notebook?.name
  );
  const { embed: _embed } = useRouteParams(notebooks({}).notebook);
  const isEmbed = Boolean(_embed);

  const pageTitle = useMemo(() => actions.notebook?.name, [actions.notebook]);

  const { sendMessage } = useAnnotations_();

  const onUpdateSuggestion = useCallback(
    ({ blockId, value }: { blockId: string; value: string }) => {
      sendMessage({
        value,
        blockId,
      });
    },
    [sendMessage]
  );

  return (
    <Frame
      Heading="h1"
      suspenseFallback={null}
      title={pageTitle ?? 'New Notebook'}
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
            onUpdateSuggestion={onUpdateSuggestion}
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

/* eslsnt-disable prefer-destructuring */
import {
  type RemoteComputer,
  getRemoteComputer,
} from '@decipad/remote-computer';
import type { DocSyncEditor } from '@decipad/docsync';
import {
  useFinishOnboarding,
  useGetNotebookMetaQuery,
} from '@decipad/graphql-client';
import type { AnnotationArray } from '@decipad/react-contexts';
import {
  ComputerContextProvider,
  ControllerProvider,
  EditorChangeContextProvider,
  useAiCreditsStore,
  AnnotationsProvider,
  useNotebookMetaData,
} from '@decipad/react-contexts';
import { notebooks, useRouteParams } from '@decipad/routing';
import {
  EditorPlaceholder,
  NotebookPage,
  TopbarPlaceholder,
  AddCreditsModal,
  useSetCssVarWidth,
} from '@decipad/ui';
import type { FC } from 'react';
import { Suspense, useState, useEffect, useCallback, useRef } from 'react';
import { Subject } from 'rxjs';
import { ErrorPage } from '../../meta';
import { useAnimateMutations } from './hooks/useAnimateMutations';
import { Topbar, Tabs, Sidebar, Editor } from './LoadComponents';
import { useScenarioNavigate } from '@decipad/ui';
import { nanoid } from 'nanoid';
import { useEditorClientEvents } from '../../hooks/useEditorClientEvents';
import { ClientEventsContext } from '@decipad/client-events';
import { useInitializeResourceUsage } from '../../hooks';

/**
 * Entire Application Wrapper.
 *
 * It does no requesting or suspending itself (And should remain this way).
 * And instead renders the suspense barriers, and components that will suspend themselves.
 *
 * This is the only component that should contain suspend barriers.
 */
export const Notebook: FC = () => {
  const {
    notebook: { id: notebookId },
    embed: _embed,
  } = useRouteParams(notebooks({}).notebook);
  const isEmbed = Boolean(_embed);

  const [changeSubject] = useState(() => new Subject<undefined>());
  const [docsync, setDocsync] = useState<DocSyncEditor | undefined>();
  const [computer, setComputer] = useState<RemoteComputer>(getRemoteComputer());
  const [error, setError] = useState<Error | undefined>(undefined);

  const { setWorkspacePlan } = useNotebookMetaData();

  const [{ data: notebookMetadaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const [anonUser, getAnonUser] = useGetOrCreateAnonUserMutation();

  useEffect(() => {
    getAnonUser({ padId: notebookId });
  }, [getAnonUser]);

  const [scenarioId, setSelectedScenario] = useScenarioNavigate();

  useEffect(() => {
    if (!anonUser.data?.getOrCreateAnonUser) {
      return;
    }
    if (scenarioId) {
      return;
    }
    if (!docsync) {
      return;
    }
    // TODO check for existing/visible scenarios before creating a new one
    const newScenarioId = nanoid();

    setSelectedScenario(newScenarioId);
  }, [anonUser, scenarioId, docsync]);
  useInitializeResourceUsage(notebookMetadaData?.getPadById?.workspace);

  useEffect(() => {
    setWorkspacePlan(notebookMetadaData?.getPadById?.workspace?.plan || 'free');
  }, [
    notebookId,
    notebookMetadaData?.getPadById?.workspace?.plan,
    setWorkspacePlan,
  ]);

  useAnimateMutations();
  useFinishOnboarding();

  const { isBuyCreditsModalOpen, setIsBuyCreditsModalOpen } =
    useAiCreditsStore();

  const articleRef = useSetCssVarWidth('editorWidth');
  const props = {
    notebookId,
    docsync,
  };

  const [scenarios, refetchScenarios] = useGetScenariosByPadIdQuery({
    variables: {
      padId: notebookId,
    },
  });

  const [suggestions, getSuggestions] = useGetSuggestionsByScenarioIdQuery({
    variables: {
      scenarioId: scenarioId!, // We can use ! because this pauses if scenarioId isn't present
    },
    pause: !scenarioId,
  });

  const fetchedScenarioId = useRef<string | undefined>(undefined);
  const suggestionsIntervalId = useRef<NodeJS.Timer | undefined>(undefined);

  useEffect(() => {
    console.log('scenarioId', scenarioId, fetchedScenarioId.current);
    if (
      fetchedScenarioId.current === scenarioId ||
      typeof scenarioId !== 'string'
    ) {
      return;
    }
    fetchedScenarioId.current = scenarioId;
    if (suggestionsIntervalId.current) {
      clearInterval(suggestionsIntervalId.current);
    }
    getSuggestions({
      requestPolicy: 'network-only',
      variables: {
        scenarioId: scenarioId!,
      },
    });

    suggestionsIntervalId.current = setInterval(() => {
      getSuggestions({
        requestPolicy: 'network-only',
        variables: {
          scenarioId: scenarioId!,
        },
      });
    }, 5000);
  }, [scenarioId]);

  const scenariosIntervalId = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    clearInterval(scenariosIntervalId.current ?? undefined);
    scenariosIntervalId.current = setInterval(() => {
      refetchScenarios({
        requestPolicy: 'network-only',
        variables: {
          padId: notebookId,
        },
      });
    }, 5000);
    return () => {
      if (scenariosIntervalId.current) {
        clearInterval(scenariosIntervalId.current);
      }
    };
  }, [notebookId, docsync]);

  const [expandedBlockId, setExpandedBlockId] = useState<string | null>(null);

  const { setSidebar, sidebar } = useNotebookMetaData((state) => ({
    setSidebar: state.setSidebar,
    sidebar: state.sidebarComponent,
  }));

  const handleExpandedBlockId = useCallback(
    (blockId: string | null) => {
      if (sidebar !== 'annotations') {
        setSidebar('annotations');
      }
      setExpandedBlockId(blockId);
    },
    [setExpandedBlockId, setSidebar, sidebar]
  );

  const [annotations, setAnnotations] = useState<AnnotationArray | undefined>(
    undefined
  );

  const editorClientEvents = useEditorClientEvents(notebookId);

  if (error) {
    return getNotebookError(error);
  }

  return (
    <EditorChangeContextProvider changeSubject={changeSubject}>
      <ControllerProvider.Provider value={docsync}>
        <ClientEventsContext.Provider value={editorClientEvents}>
          <ComputerContextProvider computer={computer}>
            <AnnotationsProvider
              value={{
                annotations: annotations,
                articleRef,
                scenarioId: scenarioId || null,
                scenarios: scenarios.data?.getScenariosByPadId || [],
                expandedBlockId,
                setAnnotations,
                suggestions:
                  suggestions.data?.getSuggestionsByScenarioId || null,
                handleExpandedBlockId,
                permission:
                  notebookMetadaData?.getPadById?.myPermissionType ?? null,
              }}
            >
              <NotebookPage
                notebook={
                  <Suspense fallback={<EditorPlaceholder />}>
                    <Editor
                      notebookId={notebookId}
                      docsync={docsync}
                      setDocsync={setDocsync}
                      setComputer={setComputer}
                      setError={setError}
                    />
                  </Suspense>
                }
                topbar={
                  <Suspense fallback={<TopbarPlaceholder />}>
                    <Topbar {...props} />
                  </Suspense>
                }
                articleRef={articleRef}
                sidebar={
                  <Suspense>
                    <Sidebar {...props} />
                  </Suspense>
                }
                tabs={
                  !isEmbed && docsync ? (
                    <Tabs
                      notebookId={notebookId}
                      controller={docsync}
                      docsync={docsync}
                    />
                  ) : null
                }
                isEmbed={isEmbed}
                isReadOnly={docsync?.isReadOnly}
                permission={notebookMetadaData?.getPadById?.myPermissionType}
              />
              <Suspense>
                {isBuyCreditsModalOpen && (
                  <AddCreditsModal
                    closeAction={() => setIsBuyCreditsModalOpen(false)}
                  />
                )}
              </Suspense>
            </AnnotationsProvider>
          </ComputerContextProvider>
        </ClientEventsContext.Provider>
      </ControllerProvider.Provider>
    </EditorChangeContextProvider>
  );
};

export default Notebook;

export function getNotebookError(error: Error | undefined): JSX.Element | null {
  if (error) {
    if (/no such/i.test(error?.message) || /forbidden/i.test(error?.message))
      return <ErrorPage Heading="h1" wellKnown="404" />;
    throw error;
  }
  return null;
}
function useGetOrCreateAnonUserMutation(): [any, any] {
  throw new Error('Function not implemented.');
}

function useGetScenariosByPadIdQuery(arg0: {
  variables: { padId: string };
}): [any, any] {
  throw new Error('Function not implemented.');
}

function useGetSuggestionsByScenarioIdQuery(arg0: {
  variables: { scenarioId: string };
  pause: boolean;
}): [any, any] {
  throw new Error('Function not implemented.');
}

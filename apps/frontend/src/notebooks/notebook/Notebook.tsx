import type { DocSyncEditor } from '@decipad/docsync';
import {
  useFinishOnboarding,
  useGetNotebookMetaQuery,
  useRecordPadEventMutation,
} from '@decipad/graphql-client';
import {
  AnnotationArray,
  useCurrentWorkspaceStore,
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
  PaywallModal,
} from '@decipad/ui';
import type { FC } from 'react';
import { Suspense, useState, useEffect, useCallback } from 'react';
import { Subject } from 'rxjs';
import { ErrorPage } from '../../meta';
import { useAnimateMutations } from './hooks/useAnimateMutations';
import { Topbar, Tabs, Sidebar, Editor } from './LoadComponents';
import { useScenarioNavigate } from './hooks/useScenarioNavigate';
import { useEditorClientEvents } from '../../hooks/useEditorClientEvents';
import { ClientEventsContext } from '@decipad/client-events';
import { useInitializeResourceUsage } from '../../hooks';

const getAnonMeta = async () => {
  const getBrowserName = (userAgent: string) => {
    // The order matters here, and this may report false positives for unlisted browsers.

    if (userAgent.includes('Firefox')) {
      // "Mozilla/5.0 (X11; Linux i686; rv:104.0) Gecko/20100101 Firefox/104.0"
      return 'Mozilla Firefox';
    }
    if (userAgent.includes('SamsungBrowser')) {
      // "Mozilla/5.0 (Linux; Android 9; SAMSUNG SM-G955F Build/PPR1.180610.011) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/9.4 Chrome/67.0.3396.87 Mobile Safari/537.36"
      return 'Samsung Internet';
    }
    if (userAgent.includes('Opera') || userAgent.includes('OPR')) {
      // "Mozilla/5.0 (Macintosh; Intel Mac OS X 12_5_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36 OPR/90.0.4480.54"
      return 'Opera';
    }
    if (userAgent.includes('Edge')) {
      // "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299"
      return 'Microsoft Edge (Legacy)';
    }
    if (userAgent.includes('Edg')) {
      // "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36 Edg/104.0.1293.70"
      return 'Microsoft Edge (Chromium)';
    }
    if (userAgent.includes('Chrome')) {
      // "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36"
      return 'Google Chrome or Chromium';
    }
    if (userAgent.includes('Safari')) {
      // "Mozilla/5.0 (iPhone; CPU iPhone OS 15_6_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1"
      return 'Apple Safari';
    }
    return 'unknown';
  };

  if (typeof window === 'undefined') {
    return 'Unknown location using Unknown device and Unknown browser';
  }
  // Get browser information
  const browser = getBrowserName(navigator.userAgent);

  // Determine device type based on userAgent
  const { userAgent } = navigator;

  let device = 'Desktop';
  if (/Mobi|Android/i.test(userAgent)) {
    device = 'Mobile';
  } else if (/Tablet|iPad/i.test(userAgent)) {
    device = 'Tablet';
  }

  let city = 'Unknown location';

  const getData = async () => {
    try {
      const response = await fetch(`http://ip-api.com/json/`);
      const data = await response.json();
      city = data.city;
    } catch (error) {
      console.error('Error fetching city data:', error);
    }
  };

  await getData();

  return `Someone from ${city} using ${device} ${browser}`;
};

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
    alias: aliasId,
  } = useRouteParams(notebooks({}).notebook);
  const isEmbed = Boolean(_embed);

  const [changeSubject] = useState(() => new Subject<undefined>());
  const [docsync, setDocsync] = useState<DocSyncEditor | undefined>();
  const [error, setError] = useState<Error | undefined>(undefined);

  const { setWorkspacePlan } = useNotebookMetaData();

  const [{ data: notebookMetadaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const [, recordPadEvent] = useRecordPadEventMutation();

  const onRecordPadEvent = useCallback(
    async (event: string, data: string, meta: string) => {
      await recordPadEvent({
        padId: notebookId,
        aliasId: aliasId || notebookId,
        event,
        data,
        meta,
      });
    },
    [notebookId, recordPadEvent, aliasId]
  );

  const onRecordReaderLoadPad = useCallback(
    async (data: string) => {
      const meta = await getAnonMeta();
      if (!docsync?.isReadOnly) {
        return;
      }
      await onRecordPadEvent('notebook_load', data, meta);
    },
    [onRecordPadEvent, docsync?.isReadOnly]
  );

  // TODO: fix all this stuffs
  useEffect(() => {
    if (!docsync) {
      return;
    }

    onRecordReaderLoadPad('Notebook loaded');
  }, [onRecordReaderLoadPad, docsync]);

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
  const {
    setIsUpgradeWorkspaceModalOpen,
    isUpgradeWorkspaceModalOpen,
    workspaceInfo,
  } = useCurrentWorkspaceStore();

  const [scenarioId] = useScenarioNavigate();
  const props = {
    notebookId,
    docsync,
  };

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
          <AnnotationsProvider
            value={{
              annotations,
              setAnnotations,
              aliasId: aliasId || null,
              scenarioId: scenarioId || null,
              expandedBlockId,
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
                    setError={setError}
                  />
                </Suspense>
              }
              topbar={
                <Suspense fallback={<TopbarPlaceholder />}>
                  <Topbar {...props} />
                </Suspense>
              }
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
              {isUpgradeWorkspaceModalOpen && (
                <PaywallModal
                  onClose={() => setIsUpgradeWorkspaceModalOpen(false)}
                  workspaceId={workspaceInfo.id ?? ''}
                  hasFreeWorkspaceSlot={false}
                  currentPlan={workspaceInfo.plan ?? undefined}
                  isCreatingNewWorkspace={false}
                />
              )}
            </Suspense>
          </AnnotationsProvider>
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

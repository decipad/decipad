import { isFlagEnabled } from '@decipad/feature-flags';
import {
  useFinishOnboarding,
  useGetNotebookMetaQuery,
  useRecordPadEventMutation,
} from '@decipad/graphql-client';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import {
  CategoriesContextProvider,
  useAiCreditsStore,
  useCurrentWorkspaceStore,
  useNotebookMetaData,
} from '@decipad/react-contexts';
import { useCanUseDom } from '@decipad/react-utils';
import { useNotebookRoute } from '@decipad/routing';
import {
  AddCreditsModal,
  EditorPlaceholder,
  NotebookPage,
  PaywallModal,
  Toolbar,
  useSetCssVarWidth,
  // NotebookListPlaceholder,
  useScrollToHash,
  MarkdownFormProvider,
} from '@decipad/ui';
import { getAnonUserMetadata } from '@decipad/utils';
import {
  FC,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useInitializeResourceUsage } from '../../hooks';
import { DataDrawer } from './data-drawer';
import { NotebookErrorBoundary, notebookErrorFactory } from './Errors';
import {
  useBackActions,
  useIsReadOnlyPermission,
  useLoadEditor,
  useNotebookStateAndActions,
} from './hooks';
import { useAnimateMutations } from './hooks/useAnimateMutations';
import { Editor, Sidebar, Tabs, Topbar } from './LoadComponents';
import { analytics } from '@decipad/client-events';
import { useSession } from 'next-auth/react';
import { NotebookLogs } from './NotebookLogs';
import { EditorController } from '@decipad/notebook-tabs';
import { Outlet, useLocation } from 'react-router-dom';

// TODO: fix this import.
import { AppWrapper, MainWrapper } from 'libs/ui/src/pages/NotebookPage/styles';
import {
  ResizablePanel,
  ResizablePanelGroup,
  ResizableHandle,
} from 'libs/ui/src/ui/resizable';

import { ChatPanel } from './chat/chat-panel';
import { ToolbarContainer } from 'libs/ui/src/ui/toolbar-container';
import { GlobalFilters } from '@decipad/editor';
import { useNotebookTitleChange } from './Editor.helpers';
import { Deci } from 'libs/ui/src/icons';
import { blockSelectionStore } from '@udecode/plate-selection';
import { getNodeString } from '@udecode/plate-common';
import { Button } from 'libs/ui/src/ui/button';
import { Input } from 'libs/ui/src/ui/input';
import { NotebookActions } from '../NotebookActions';
import { useReactiveEditorChildren } from './hooks/useReactiveEditorChildren';
import { checkEditorEmpty } from '../../utils/checkEditorEmpty';

const inLocalDev =
  'location' in globalThis && /localhost/.test(globalThis.location.hostname);

const WithTopbar: FC = () => {
  const { isEmbed, notebookId } = useNotebookRoute();
  const [isNameFocused, setIsNameFocused] = useState(false);

  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const [isNavBarVisible, setIsNavBarVisible] = useState(true);

  const [notebookName, setNotebookName] = useState('Untitled');
  useEffect(() => {
    setNotebookName(notebookMetaData?.getPadById?.name ?? 'Untitled');
  }, [notebookMetaData?.getPadById?.name]);

  const workspaceId = notebookMetaData?.getPadById?.workspace?.id;
  const workspaces = notebookMetaData?.workspaces;

  const { onNotebookTitleChange } = useNotebookTitleChange(notebookId);
  const updateTitle = (title: string) => {
    onNotebookTitleChange(title);
  };

  const onBack = useBackActions({
    workspace: notebookMetaData?.getPadById?.workspace,
    userWorkspaces: notebookMetaData?.workspaces ?? [],
    isSharedNotebook: notebookMetaData?.getPadById?.myPermissionType == null,
  });

  const actions = useNotebookStateAndActions();

  const [controller, setContextItem] = useNotebookWithIdState(
    (s) => [s.controller, s.setContextItem] as const
  );

  useEffect(() => {
    if (actions.error) {
      throw notebookErrorFactory(actions.error.message);
    }
  }, [actions.error]);

  useEffect(() => {
    if (controller == null) {
      return;
    }

    const c: EditorController = controller;

    return blockSelectionStore.store.subscribe(() => {
      const ids = blockSelectionStore.get.selectedIds() as Set<string>;

      const selectedNodesText = Array.from(ids.keys())
        .map(c.getEntryFromId.bind(c))
        .filter(
          (e): e is NonNullable<ReturnType<typeof c.getEntryFromId>> =>
            e != null
        )
        .map((e) => e[0])
        .map(getNodeString);

      // console.log(selectedNodesText.join('\n'));

      setContextItem('selected-block', selectedNodesText.join('\n'));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controller, blockSelectionStore]);

  const scrollToRef = useScrollToHash();

  // This is silly...
  // We shouldn't have some weird flag. Readonly mode just shouldn't conditionally render so much stuff.
  // We should have a somewhat seperate notebook page, so we don't even need to include these components
  // in the readonly bundle if we don't want to.
  const shouldRenderNavigationSidebar = useMemo(() => {
    if (!notebookMetaData?.getPadById) {
      return false;
    }
    return (
      isFlagEnabled('NAV_SIDEBAR') &&
      ['ADMIN', 'WRITE'].includes(
        notebookMetaData.getPadById.myPermissionType || ''
      ) &&
      isNavBarVisible &&
      !isEmbed
    );
  }, [isEmbed, notebookMetaData, isNavBarVisible]);

  if (workspaceId == null || workspaces == null) {
    return null;
  }

  const navigateBack = () => {
    onBack();
  };

  return (
    <>
      <ResizablePanelGroup direction="horizontal" autoSaveId="main-layout">
        <ResizablePanel minSize={15} maxSize={40}>
          <div className="flex flex-col h-full bg-white max-h-[100vh]">
            <ToolbarContainer>
              <Button
                size="iconSm"
                onClick={() => navigateBack()}
                className="mr-1"
              >
                <Deci className="size-5" />
              </Button>
              <div className="relative w-full overflow-hidden">
                <Input
                  type="text"
                  value={notebookName}
                  onChange={(e) => setNotebookName(e.target.value)}
                  onBlur={() => {
                    updateTitle(notebookName);
                    setIsNameFocused(false);
                  }}
                  onFocus={() => setIsNameFocused(true)}
                  className="w-full px-2 border-transparent shadow-none focus-visible:border focus-visible:shadow-xs pt-[5px] text-[16px]!"
                />
                {!isNameFocused && (
                  <div className="absolute right-0 top-0 h-full w-20 bg-gradient-to-r from-transparent to-background pointer-events-none"></div>
                )}
              </div>
              <NotebookActions
                workspaces={workspaces}
                workspaceId={workspaceId}
                notebookId={notebookId}
              />
            </ToolbarContainer>

            <MarkdownFormProvider>
              <ChatPanel />
            </MarkdownFormProvider>
          </div>
        </ResizablePanel>
        <ConditionalRightPanel>
          <div className="flex flex-col h-full">
            <ToolbarContainer>
              <Topbar
                toggleNavBarVisibility={() =>
                  setIsNavBarVisible(isNavBarVisible)
                }
                isNavBarVisible={isNavBarVisible}
                shouldRenderNavigationSidebar={shouldRenderNavigationSidebar}
                workspaceId={workspaceId}
              />
            </ToolbarContainer>
            {/* <GlobalFilters /> */}
            <MainWrapper
              isEmbed={isEmbed}
              ref={scrollToRef as React.RefObject<HTMLDivElement>}
              hasTabs={true}
            >
              <Outlet />
            </MainWrapper>
          </div>
        </ConditionalRightPanel>
      </ResizablePanelGroup>
    </>
  );
};

const ConditionalRightPanel = ({ children }: { children: React.ReactNode }) => {
  const [isEditorEmpty, setIsEditorEmpty] = useState(true);
  const [controller] = useNotebookWithIdState((s) => [s.controller]);

  const nodes = useReactiveEditorChildren({ controller });

  useEffect(() => {
    setIsEditorEmpty(checkEditorEmpty(nodes));
  }, [nodes]);

  return (
    <>
      {!isEditorEmpty && <ResizableHandle />}
      {!isEditorEmpty ? (
        <ResizablePanel>{children}</ResizablePanel>
      ) : (
        <div className="w-0 h-0 opacity-0">{children}</div>
      )}
    </>
  );
};

export const NotebookEditor: FC = () => {
  const articleRef = useSetCssVarWidth('editorWidth');
  const isReadOnly = useIsReadOnlyPermission();

  const { notebookId, isEmbed } = useNotebookRoute();

  const [docsync, isDataDrawerOpen] = useNotebookWithIdState(
    (s) => [s.editor, s.isDataDrawerOpen] as const
  );

  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const workspaceId = notebookMetaData?.getPadById?.workspace?.id;
  const workspaces = notebookMetaData?.workspaces;

  if (workspaceId == null || workspaces == null) {
    return null;
  }

  return (
    <NotebookPage
      articleRef={articleRef}
      notebook={
        <Suspense fallback={<EditorPlaceholder />}>
          {isReadOnly && !inLocalDev && (
            <NotebookLogs notebookId={notebookId} />
          )}
          <Editor />
        </Suspense>
      }
      sidebar={
        <Suspense>
          <Sidebar workspaceId={workspaceId} />
        </Suspense>
      }
      tabs={
        !isEmbed && docsync ? (
          <Suspense fallback={<></>}>
            <Tabs
              isReadOnly={
                notebookMetaData?.getPadById?.myPermissionType == null ||
                notebookMetaData.getPadById.myPermissionType === 'READ'
              }
            />
          </Suspense>
        ) : null
      }
      dataDrawer={<DataDrawer workspaceId={workspaceId} />}
      isDataDrawerOpen={isDataDrawerOpen}
      isEmbed={isEmbed}
      isReadOnly={docsync?.isReadOnly}
      permission={notebookMetaData?.getPadById?.myPermissionType}
    />
  );
};

/**
 * Entire Application Wrapper.
 *
 * It does no requesting or suspending itself (And should remain this way).
 * And instead renders the suspense barriers, and components that will suspend themselves.
 *
 * This is the only component that should contain suspend barriers.
 */
export const Notebook: FC = memo(() => {
  const { notebookId, aliasId, isEmbed } = useNotebookRoute();
  const { setWorkspacePlan, setSidebar } = useNotebookMetaData();
  const canUseDom = useCanUseDom();
  const { data: session } = useSession();

  const setPermission = useNotebookWithIdState((s) => s.setPermission);

  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  useEffect(() => {
    setPermission(notebookMetaData?.getPadById?.myPermissionType ?? undefined);
  }, [notebookMetaData?.getPadById?.myPermissionType, setPermission]);

  useEffect(() => {
    const workspaceId = notebookMetaData?.getPadById?.workspace?.id;

    if (workspaceId == null || session == null || session.user == null) {
      return;
    }

    analytics.identify(session.user.id, {
      email: session.user.email!,
      workspaceId,
    });
  }, [session, notebookMetaData]);

  const { pathname } = useLocation();

  useEffect(() => {
    // close the sidebar when the notebook is loaded
    setSidebar({ type: 'closed' });
  }, [setSidebar, pathname]);

  const isReadOnly = useIsReadOnlyPermission();

  const [, recordPadEvent] = useRecordPadEventMutation();

  useLoadEditor();

  const onRecordPadEvent = useCallback(
    async (name: string, meta: string) => {
      if (aliasId) {
        await recordPadEvent({
          padId: notebookId,
          aliasId,
          name,
          meta,
        });
      }
    },
    [notebookId, recordPadEvent, aliasId]
  );

  // TODO: fix all this stuffs
  useEffect(() => {
    const onRecordReaderLoadPad = async () => {
      const meta = (await getAnonUserMetadata()).join(', ');
      if (isReadOnly) {
        return;
      }
      await onRecordPadEvent('notebook_load', meta);
    };

    onRecordReaderLoadPad();
  }, [isReadOnly, onRecordPadEvent]);

  useInitializeResourceUsage(notebookMetaData?.getPadById?.workspace);

  useEffect(() => {
    setWorkspacePlan(notebookMetaData?.getPadById?.workspace?.plan || 'free');
  }, [
    notebookId,
    notebookMetaData?.getPadById?.workspace?.plan,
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

  return (
    <NotebookErrorBoundary>
      <CategoriesContextProvider>
        <AppWrapper isEmbed={isEmbed}>
          <WithTopbar />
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
        </AppWrapper>
      </CategoriesContextProvider>
      {/* Feature flagging the feature flag switcher makes it unreacheable in
      production, even if you press the shortcut, unless you know how */}
      {canUseDom &&
        isFlagEnabled('DEVELOPER_TOOLBAR') &&
        createPortal(<Toolbar />, document.getElementById('root')!)}
    </NotebookErrorBoundary>
  );
});

export default Notebook;

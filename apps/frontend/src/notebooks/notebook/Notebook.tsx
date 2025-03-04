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
  TopbarPlaceholder,
  useSetCssVarWidth,
  NotebookListPlaceholder,
} from '@decipad/ui';
import { useNotebookTitleChange } from './Editor.helpers';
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
import { NotebookErrorBoundary } from './Errors';
import { useIsReadOnlyPermission } from './hooks';
import { useAnimateMutations } from './hooks/useAnimateMutations';
import {
  Editor,
  NavigationSidebar,
  Sidebar,
  Tabs,
  Topbar,
} from './LoadComponents';
import { analytics } from '@decipad/client-events';
import { useSession } from 'next-auth/react';
import { plugins } from '@decipad/editor-config';
import { useEditorEvents } from './hooks/useEditorEvents';
import { useNotebookWarning } from './hooks/useNotebookWarning';
import { useLocalBackupNotice } from './hooks/useLocalBackupNotice';
import { NotebookLogs } from './NotebookLogs';

const inLocalDev =
  'location' in globalThis && /localhost/.test(globalThis.location.hostname);

/**
 * Entire Application Wrapper.
 *
 * It does no requesting or suspending itself (And should remain this way).
 * And instead renders the suspense barriers, and components that will suspend themselves.
 *
 * This is the only component that should contain suspend barriers.
 */
export const Notebook: FC = memo(() => {
  const { notebookId, isEmbed, aliasId, secret } = useNotebookRoute();
  const { setWorkspacePlan } = useNotebookMetaData();
  const canUseDom = useCanUseDom();
  const { data: session } = useSession();

  const [isNavBarVisible, setIsNavBarVisible] = useState(true);

  const [setPermission, isDataDrawerOpen] = useNotebookWithIdState(
    (s) => [s.setPermission, s.isDataDrawerOpen] as const
  );

  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const isNavigationSidebarEnabled = useMemo(
    () => isFlagEnabled('NAV_SIDEBAR'),
    []
  );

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

  const isReadOnly = useIsReadOnlyPermission();

  const [, recordPadEvent] = useRecordPadEventMutation();

  // TODO: Change computer to remove the `undefined`.

  const { onNotebookTitleChange } = useNotebookTitleChange(
    notebookId,
    notebookMetaData?.getPadById?.name,
  );

  // TODO: Move this block out into it's own component
  // ============================================
  const [docsync, initEditor, computer] = useNotebookWithIdState(s => [s.editor, s.initEditor, s.computer!] as const);
  const { padConnectionParams, initialState } = notebookMetaData?.getPadById ?? {};

  useEditorEvents(docsync);
  useNotebookWarning()
  useLocalBackupNotice();

  useEffect(() => {
    if (padConnectionParams == null || initialState == null) {
      return;
    }

    const editorPlugins = plugins({
      computer,
    })

    initEditor({
      notebookId,
      getSession: () => (session ?? undefined),
      options: {
        plugins: editorPlugins,
        onChangeTitle: onNotebookTitleChange,
        docsync: {
          readOnly: isReadOnly,
          authSecret: secret,
          connectionParams: padConnectionParams,
          initialState,
          protocolVersion: 2,
        }
      }
    });
  }, [notebookId, initEditor, computer, padConnectionParams, initialState, onNotebookTitleChange]);
  // ============================================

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

  const articleRef = useSetCssVarWidth('editorWidth');

  const props = useMemo(() => {
    return {
      notebookId,
      docsync,
      workspaceId: workspaceInfo.id ?? '',
    };
  }, [notebookId, docsync, workspaceInfo.id]);

  const notebookSideBarProps = useMemo(() => {
    return {
      notebookId,
      workspaceId: workspaceInfo.id ?? '',
      workspaces: notebookMetaData?.workspaces ?? [],
    };
  }, [workspaceInfo.id, notebookMetaData?.workspaces, notebookId]);

  const shouldRenderNavigationSidebar = useMemo(() => {
    if (!notebookMetaData?.getPadById) {
      return false;
    }
    return (
      isNavigationSidebarEnabled &&
      ['ADMIN', 'WRITE'].includes(
        notebookMetaData.getPadById.myPermissionType || ''
      ) &&
      isNavBarVisible &&
      !isEmbed
    );
  }, [isEmbed, notebookMetaData, isNavBarVisible, isNavigationSidebarEnabled]);

  const toggleNavBarVisibility = useCallback(
    () => setIsNavBarVisible((v) => !v),
    []
  );

  const topBarProps = useMemo(() => {
    return {
      notebookId,
      docsync,
      isNavBarVisible,
      shouldRenderNavigationSidebar: isNavigationSidebarEnabled,
      toggleNavBarVisibility,
    };
  }, [
    notebookId,
    docsync,
    isNavBarVisible,
    isNavigationSidebarEnabled,
    toggleNavBarVisibility,
  ]);

  return (
    <NotebookErrorBoundary>
      <CategoriesContextProvider>
        <NotebookPage
          articleRef={articleRef}
          notebook={
            <Suspense fallback={<EditorPlaceholder />}>
              <Editor />
              {
                isReadOnly && !inLocalDev && (
                  <NotebookLogs notebookId={notebookId} />
                )
              }
            </Suspense>
          }
          /* even if this logic seems redundant please
           * do not remove it because otherwise this will
           * break newly created notebooks
           */
          shouldRenderNavigationSidebar={shouldRenderNavigationSidebar}
          leftSidebar={
            <Suspense fallback={<NotebookListPlaceholder bgColour="heavy" />}>
              {shouldRenderNavigationSidebar && (
                <NavigationSidebar {...notebookSideBarProps} />
              )}
            </Suspense>
          }
          topbar={
            <Suspense fallback={<TopbarPlaceholder />}>
              <Topbar {...topBarProps} />
            </Suspense>
          }
          sidebar={
            <Suspense>
              <Sidebar {...props} />
            </Suspense>
          }
          tabs={
            !isEmbed && docsync ? (
              <Suspense fallback={<></>}>
                <Tabs
                  notebookId={notebookId}
                  controller={docsync}
                  docsync={docsync}
                />
              </Suspense>
            ) : null
          }
          dataDrawer={
            workspaceInfo.id != null && (
              <DataDrawer workspaceId={workspaceInfo.id} />
            )
          }
          isDataDrawerOpen={isDataDrawerOpen}
          isEmbed={isEmbed}
          isReadOnly={docsync?.isReadOnly}
          permission={notebookMetaData?.getPadById?.myPermissionType}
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

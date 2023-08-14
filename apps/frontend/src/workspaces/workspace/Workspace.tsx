import {
  useCreateNotebookMutation,
  useCreateSectionMutation,
  useCreateWorkspaceMutation,
  useDeleteNotebookMutation,
  useDeleteSectionMutation,
  useDeleteWorkspaceMutation,
  useDuplicateNotebookMutation,
  useGetWorkspacesQuery,
  useImportNotebookMutation,
  useMoveNotebookMutation,
  useRenameWorkspaceMutation,
  useUnarchiveNotebookMutation,
  useUpdateNotebookArchiveMutation,
  useUpdateNotebookStatusMutation,
  useUpdateSectionAddNotebookMutation,
  useUpdateSectionMutation,
  useUserQuery,
} from '@decipad/graphql-client';
import {
  NotebookMetaActions,
  useCurrentWorkspaceStore,
} from '@decipad/react-contexts';
import { notebooks, useRouteParams, workspaces } from '@decipad/routing';
import { useToast } from '@decipad/toast';
import {
  CreateWorkspaceModal,
  Dashboard,
  DashboardSidebar,
  DashboardSidebarPlaceholder,
  EditMembersModal,
  EditUserModal,
  EditWorkspaceModal,
  LoadingLogo,
  NotebookList,
  NotebookListItem,
  NotebookListPlaceholder,
  PaymentSubscriptionStatusModal,
  TColorKeys,
  TColorStatus,
  WorkspaceHero,
} from '@decipad/ui';
import stringify from 'json-stringify-safe';
import sortBy from 'lodash.sortby';
import { signOut, useSession } from 'next-auth/react';
import { ComponentProps, FC, useCallback, useEffect, useMemo } from 'react';
import {
  Outlet,
  Route,
  Routes,
  matchPath,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { useIntercom } from 'react-use-intercom';
import { ErrorPage, Frame, LazyRoute } from '../../meta';
import {
  exportNotebook,
  exportNotebookBackups,
  filterPads,
  makeIcons,
} from '../../utils';
import { useMutationResultHandler } from '../../utils/useMutationResultHandler';
import EditDataConnectionsModal from './EditDataConnectionsModal';
import { NotebookList as FrontendNotebookList } from './NotebookList';

type WorkspaceProps = {
  readonly isRedirectFromStripe?: boolean;
};

const Workspace: FC<WorkspaceProps> = ({ isRedirectFromStripe }) => {
  const { show, showNewMessage } = useIntercom();
  const { setCurrentWorkspaceInfo } = useCurrentWorkspaceStore();

  const showFeedback = useCallback(() => {
    show();
    showNewMessage();
  }, [show, showNewMessage]);

  const { workspaceId } = useRouteParams(workspaces({}).workspace);
  const currentWorkspaceRoute = workspaces({}).workspace({
    workspaceId,
  });
  const navigate = useNavigate();
  const { '*': maybeWorkspaceFolder } = useParams();
  const { params } = (maybeWorkspaceFolder &&
    matchPath(
      currentWorkspaceRoute.section.templateWithQuery,
      `/${maybeWorkspaceFolder}`
    )) || { params: { sectionId: null } };
  const sectionId = params?.sectionId;
  const isArchivePage = maybeWorkspaceFolder === 'archived';
  const isSharedPage = maybeWorkspaceFolder === 'shared';

  const { data: session } = useSession();
  const { data: user } = useUserQuery()[0];

  const toast = useToast();

  const [result, refetch] = useGetWorkspacesQuery({
    requestPolicy: 'cache-first',
  });

  const createNotebook = useMutationResultHandler(
    useCreateNotebookMutation()[1],
    'Failed to create notebook'
  );
  const deleteNotebook = useMutationResultHandler(
    useUpdateNotebookArchiveMutation()[1],
    'Failed to remove notebook'
  ); // soft delete
  const finalDeleteNotebook = useMutationResultHandler(
    useDeleteNotebookMutation()[1],
    'Failed to remove notebook'
  );
  const duplicateNotebook = useMutationResultHandler(
    useDuplicateNotebookMutation()[1],
    'Failed to duplicate notebook'
  );
  const moveNotebook = useMutationResultHandler(
    useMoveNotebookMutation()[1],
    'Failed to move notebook to workspace.'
  );
  const importNotebook = useMutationResultHandler(
    useImportNotebookMutation()[1],
    'Failed to import notebook.'
  );
  const createWorkspace = useMutationResultHandler(
    useCreateWorkspaceMutation()[1],
    'Failed to create workspace'
  );
  const renameWorkspace = useMutationResultHandler(
    useRenameWorkspaceMutation()[1],
    'Failed to rename workspace'
  );
  const deleteWorkspace = useMutationResultHandler(
    useDeleteWorkspaceMutation()[1],
    'Failed to remove workspace'
  );
  const changeNotebookStatus = useMutationResultHandler(
    useUpdateNotebookStatusMutation()[1]
  );
  const unarchiveNotebook = useMutationResultHandler(
    useUnarchiveNotebookMutation()[1]
  );
  const createSection = useMutationResultHandler(
    useCreateSectionMutation()[1],
    'Failed to create section'
  );
  const deleteSection = useMutationResultHandler(
    useDeleteSectionMutation()[1],
    'Failed to remove section'
  );
  const editSection = useMutationResultHandler(
    useUpdateSectionMutation()[1],
    'Failed to save section'
  );
  const movePadToSection = useMutationResultHandler(
    useUpdateSectionAddNotebookMutation()[1],
    'Failed to move notebook to section'
  );

  const signoutCallback = useCallback(() => {
    // Checklist show is stored in db, no longer needed on logout.
    // Because after any refresh it persists.

    signOut({ redirect: false }).then(() => {
      window.location.pathname = '/';
    });
  }, []);

  const { data: workspaceData, fetching: isFetching } = result;
  const fetching = isFetching || !workspaceData;

  const allWorkspaces = useMemo(
    () =>
      workspaceData?.workspaces?.map((workspace) => ({
        ...workspace,
        href: workspaces({}).workspace({
          workspaceId: workspace.id,
        }).$,
      })) ?? [],
    [workspaceData?.workspaces]
  );

  const currentWorkspace = useMemo(
    () => allWorkspaces.find((w) => w.id === workspaceId),
    [allWorkspaces, workspaceId]
  );

  useEffect(() => {
    setCurrentWorkspaceInfo({
      id: currentWorkspace?.id,
      isPremium: !!currentWorkspace?.isPremium,
      quotaLimit: currentWorkspace?.workspaceExecutedQuery?.quotaLimit,
      queryCount: currentWorkspace?.workspaceExecutedQuery?.queryCount,
    });
  }, [currentWorkspace, setCurrentWorkspaceInfo]);

  const pageInfo: ComponentProps<typeof NotebookListItem>['page'] =
    useMemo(() => {
      const sections = currentWorkspace?.sections || [];

      if (isArchivePage) return { type: 'archived', sections };
      if (isSharedPage) return { type: 'shared', sections };

      return {
        type: sectionId ? 'section' : 'workspace',
        sections,
      };
    }, [isArchivePage, isSharedPage, sectionId, currentWorkspace]);

  const filterNotebooks = useMemo(() => {
    return filterPads({ page: pageInfo.type });
  }, [pageInfo]);

  useEffect(() => {
    if (!isSharedPage) return;

    refetch();
  }, [refetch, isSharedPage]);

  const allSectionNotebooks = useMemo(
    () =>
      currentWorkspace?.sections
        .find((sct) => sct.id === sectionId)
        ?.pads?.filter(filterNotebooks)
        .map(makeIcons),
    [currentWorkspace?.sections, filterNotebooks, sectionId]
  );

  const allNotebooks = useMemo(
    () =>
      sortBy(
        currentWorkspace?.pads?.items,
        (item) => -Date.parse(item.createdAt)
      )
        .filter(filterNotebooks)
        .map(makeIcons),
    [currentWorkspace?.pads?.items, filterNotebooks]
  );

  const sharedNotebooks = useMemo(
    () =>
      sortBy(
        workspaceData?.padsSharedWithMe?.items,
        (item) => -Date.parse(item.createdAt)
      ).map(makeIcons),
    [workspaceData?.padsSharedWithMe?.items]
  );

  const showNotebooks = useMemo(
    () =>
      isSharedPage
        ? sharedNotebooks
        : sectionId
        ? allSectionNotebooks && allSectionNotebooks.length > 0
          ? allSectionNotebooks
          : []
        : allNotebooks,
    [
      allNotebooks,
      allSectionNotebooks,
      sharedNotebooks,
      isSharedPage,
      sectionId,
    ]
  );

  const paymentStatus = useMemo(
    () => currentWorkspace?.workspaceSubscription?.paymentStatus,
    [currentWorkspace?.workspaceSubscription?.paymentStatus]
  );

  if (fetching) {
    return <LoadingLogo />;
  }

  if (!currentWorkspace || !session) {
    return <ErrorPage Heading="h1" wellKnown="404" />;
  }

  const handleCreateNotebook = async () => {
    const args = {
      workspaceId,
      sectionId,
      name: 'Welcome to Decipad!',
    };

    const createdNotebookData = await createNotebook(args);
    if (createdNotebookData != null) {
      navigate(
        notebooks({}).notebook({
          notebook: createdNotebookData.createPad,
        }).$
      );
    }
  };
  const sidebarWrapper = (
    <Frame
      Heading="h1"
      title={null}
      suspenseFallback={<DashboardSidebarPlaceholder />}
    >
      <DashboardSidebar
        showFeedback={showFeedback}
        Heading="h1"
        name={user?.self?.name || 'Me'}
        email={session.user?.email || 'me@example.com'}
        onLogout={signoutCallback}
        activeWorkspace={currentWorkspace}
        allWorkspaces={allWorkspaces}
        onCreateWorkspace={() =>
          navigate(currentWorkspaceRoute.createNew({}).$)
        }
        onClickWorkspace={(id) => {
          navigate(workspaces({}).workspace({ workspaceId: id }).$);
        }}
        onCreateSection={createSection}
        onUpdateSection={editSection}
        onDeleteSection={(sId: string) => {
          deleteSection({
            workspaceId,
            sectionId: sId,
          })
            .then((res) => {
              if (res) {
                toast('Section removed', 'success');
              }
            })
            .catch((err) => {
              console.error('Failed to remove section. Error:', err);
              toast('Failed to remove section.', 'error');
            });
        }}
      />
    </Frame>
  );

  const notebookListWrapper = (
    <Frame
      Heading="h1"
      title={null}
      suspenseFallback={<NotebookListPlaceholder />}
    >
      {
        <WorkspaceHero
          name={currentWorkspace.name}
          isPremium={!!currentWorkspace.isPremium}
          membersCount={currentWorkspace.membersCount}
          onCreateNotebook={handleCreateNotebook}
          membersHref={currentWorkspaceRoute.members({}).$}
        />
      }
      <NotebookList
        notebooks={showNotebooks}
        page={pageInfo}
        mainWorkspaceRoute={!maybeWorkspaceFolder}
        onCreateNotebook={handleCreateNotebook}
        otherWorkspaces={allWorkspaces.filter(
          (workspace) => workspace.id !== currentWorkspace.id
        )}
        onMoveToSection={(pId, sId) => {
          return movePadToSection({ sectionId: sId, notebookId: pId }).catch(
            (err) => {
              console.error(`Failed to add notebook to section. Error:`, err);
              toast('Failed to add notebook to section', 'error');
            }
          );
        }}
        onDelete={(id) => {
          const fn =
            pageInfo.type === 'archived' ? finalDeleteNotebook : deleteNotebook;
          return fn({ id }).catch((err) => {
            console.error(
              `Failed to ${
                pageInfo.type === 'archived' ? 'delete' : 'archive'
              } notebook. Error:`,
              err
            );
            toast(
              `Failed to ${
                pageInfo.type === 'archived' ? 'delete' : 'archive'
              } notebook`,
              'error'
            );
          });
        }}
        onDuplicate={(id) =>
          duplicateNotebook({
            id,
            targetWorkspace: workspaceId,
          }).catch((err) => {
            console.error('Failed to duplicate notebook. Error:', err);
            toast('Failed to duplicate notebook.', 'error');
          })
        }
        onMoveToWorkspace={async (id, targetWorkspaceId) => {
          await moveNotebook({ id, workspaceId: targetWorkspaceId });
        }}
        onChangeStatus={(id, st: TColorStatus) => {
          if (TColorKeys.includes(st)) {
            changeNotebookStatus({
              id,
              status: st,
            }).catch((err) => {
              console.error('Failed to change status. Error:', err);
              toast('Failed to change notebook status', 'error');
            });
          } else {
            console.error(
              `Bad status. Error: ${st} is not valid ${stringify(
                TColorKeys,
                null,
                2
              )}`
            );
            toast('Failed to change notebook status', 'error');
          }
        }}
        onImport={(source) =>
          importNotebook({ workspaceId, source }).catch((err) => {
            console.error('Failed to import notebook. Error:', err);
            toast('Failed to import notebook.', 'error');
          })
        }
        onUnarchive={(id: string) =>
          unarchiveNotebook({
            id,
          }).catch((err) => {
            console.error('Failed to un-archive notebook. Error:', err);
            toast('Failed to move notebook to all notebooks.', 'error');
          })
        }
        showCTA={false}
      />
    </Frame>
  );

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <LazyRoute title={currentWorkspace.name}>
              <NotebookMetaActions.Provider
                value={{
                  onDeleteNotebook(id) {
                    const fn =
                      pageInfo.type === 'archived'
                        ? finalDeleteNotebook
                        : deleteNotebook;
                    fn({ id });
                  },
                  onDownloadNotebook(notebookId) {
                    exportNotebook(notebookId)();
                  },
                  onDownloadNotebookHistory(notebookId) {
                    exportNotebookBackups(notebookId)();
                  },
                  onMoveToSection(notebookId, secId) {
                    movePadToSection({ notebookId, sectionId: secId });
                  },
                  onUnarchiveNotebook(id) {
                    unarchiveNotebook({ id });
                  },
                  onChangeStatus(id, status) {
                    changeNotebookStatus({
                      id,
                      status,
                    });
                  },
                }}
              >
                <Dashboard
                  sidebar={sidebarWrapper}
                  topbar={null}
                  notebookList={
                    <>
                      <WorkspaceHero
                        name={currentWorkspace.name}
                        isPremium={!!currentWorkspace.isPremium}
                        membersCount={currentWorkspace.membersCount}
                        onCreateNotebook={handleCreateNotebook}
                        membersHref={currentWorkspaceRoute.members({}).$}
                      />
                      <FrontendNotebookList
                        pageType={pageInfo.type}
                        notebooks={currentWorkspace.pads.items}
                        sharedNotebooks={workspaceData.padsSharedWithMe.items}
                        onImport={(source) =>
                          importNotebook({
                            workspaceId: currentWorkspace.id,
                            source,
                          })
                        }
                      />
                    </>
                  }
                />
                <Outlet />
              </NotebookMetaActions.Provider>
            </LazyRoute>
          }
        >
          <Route
            path={currentWorkspaceRoute.section.templateWithQuery}
            element={<></>}
          />
          <Route
            path={currentWorkspaceRoute.archived.template}
            element={<></>}
          />
          <Route path={currentWorkspaceRoute.shared.template} element={<></>} />
          <Route
            path={currentWorkspaceRoute.createNew.template}
            element={
              <LazyRoute>
                <CreateWorkspaceModal
                  Heading="h2"
                  closeHref={currentWorkspaceRoute.$}
                  onCreate={async (workspaceName) => {
                    const data = await createWorkspace({ name: workspaceName });
                    if (data) {
                      navigate(
                        workspaces({}).workspace({
                          workspaceId: data.createWorkspace.id,
                        }).$
                      );
                    }
                  }}
                />
              </LazyRoute>
            }
          />
          <Route
            path={currentWorkspaceRoute.edit.template}
            element={
              <LazyRoute>
                <EditWorkspaceModal
                  Heading="h1"
                  name={currentWorkspace.name}
                  allowDelete={
                    workspaceData?.workspaces &&
                    workspaceData?.workspaces?.length > 1
                  }
                  closeHref={currentWorkspaceRoute.$}
                  membersHref={currentWorkspaceRoute.members({}).$}
                  onRename={async (newName) => {
                    const success = await renameWorkspace({
                      id: currentWorkspace.id,
                      name: newName,
                    });
                    if (success) {
                      navigate(currentWorkspaceRoute.$);
                    }
                  }}
                  onDelete={async () => {
                    navigate(workspaces({}).$);
                    const success = await deleteWorkspace({
                      id: currentWorkspace.id,
                    });
                    if (success) {
                      toast('Workspace deleted.', 'success');
                      navigate('/');
                    }
                  }}
                />
              </LazyRoute>
            }
          />
          <Route
            path={currentWorkspaceRoute.members.template}
            element={
              <LazyRoute>
                <EditMembersModal
                  Heading="h1"
                  closeHref={currentWorkspaceRoute.$}
                  currentWorkspace={currentWorkspace}
                />
              </LazyRoute>
            }
          />
          <Route
            path={`${currentWorkspaceRoute.connections.template}/*`}
            element={
              <LazyRoute>
                <EditDataConnectionsModal
                  Heading="h1"
                  closeHref={currentWorkspaceRoute.$}
                  currentWorkspace={currentWorkspace}
                />
              </LazyRoute>
            }
          />
        </Route>
        <Route path="*" element={<ErrorPage Heading="h1" wellKnown="404" />} />
      </Routes>
      <LazyRoute>
        <EditUserModal />
      </LazyRoute>
      {isRedirectFromStripe && (
        <LazyRoute>
          <PaymentSubscriptionStatusModal
            paymentSubscriptionStatus={paymentStatus || ''}
            templatesHref={'https://www.decipad.com/templates'}
          />
        </LazyRoute>
      )}
    </>
  );
};

export default Workspace;

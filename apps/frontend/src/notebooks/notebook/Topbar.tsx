/* eslint-disable camelcase */
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { useNotebookRoute } from '@decipad/routing';
import { TopbarPlaceholder, p13Medium } from '@decipad/ui';
import styled from '@emotion/styled';
import type { FC } from 'react';
import { memo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Tabs, TabsList, TabsTrigger } from 'libs/ui/src/ui/tabs';
import { Button } from 'libs/ui/src/ui/button';
import { Users } from 'libs/ui/src/icons';

export interface TopbarProps {
  readonly isNavBarVisible?: boolean;
  readonly toggleNavBarVisibility: () => void;
  readonly shouldRenderNavigationSidebar?: boolean;
  readonly workspaceId: string;
}

export const MenuItemButton = styled.div<{ isReadOnly?: boolean }>(
  p13Medium,
  (props) => ({
    cursor: 'pointer',
    userSelect: 'none',
    ...(!props.isReadOnly && {
      'div em': {
        cursor: 'pointer',
        userSelect: 'none',
      },
    }),
  })
);

/**
 * Entire Topbar Wrapper.
 *
 * Responsible for loading topbar dependencies, and all its elements.
 */
const Topbar: FC<TopbarProps> = memo(({ workspaceId }) => {
  const { notebookId } = useNotebookRoute();
  // const docsync = useNotebookWithIdState((s) => s.editor);
  const navigate = useNavigate();

  // const sidebarData = useNotebookMetaData((state) => ({
  //   isDefaultSidebarOpen: state.isDefaultSidebarOpen,
  //   toggleSidebar: state.toggleSidebar,
  //   component: state.sidebarComponent,
  //   setPublishingTab: state.setPublishingTab,
  //   isAiOpen: state.isAiOpen,
  //   isSidebarClosed: state.isSidebarClosed,
  //   isAnnotationsOpen: state.isAnnotationsOpen,
  //   closeSideBar: () => state.setSidebar({ type: 'closed' }),
  // }));

  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  // const publishedVersionState = usePublishedVersionState({
  //   notebookId,
  //   docsync,
  // });
  // const needsUpdate =
  //   publishedVersionState != null &&
  //   publishedVersionState !== 'up-to-date' &&
  //   (meta.data?.getPadById?.isPublic ||
  //     meta.data?.getPadById?.userConsentToFeatureOnGallery);

  // const data = meta.data?.getPadById;

  const location = useLocation();
  const currentTab = location.pathname.includes('data-tab')
    ? 'data-mode'
    : 'notebook';

  if (!meta.data?.getPadById) {
    return <TopbarPlaceholder />;
  }

  const navigateToInvite = () => {
    navigate(`/w/${workspaceId}/members`);
  };

  return (
    <>
      <Tabs value={currentTab} className="mr-auto">
        <TabsList>
          <TabsTrigger asChild value="notebook">
            <Link to="">Notebook</Link>
          </TabsTrigger>
          <TabsTrigger asChild value="data-mode">
            <Link to="data-tab" data-testid="data-mode-link">
              Data
            </Link>
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="flex-1" />

      <div className="flex gap-1 items-center">
        <Button size="sm" className="gap-1" onClick={navigateToInvite}>
          <Users width={24} height={24} /> Invite
        </Button>
        {/* <Button
          size="sm"
          onClick={() => {
            sidebarData.toggleSidebar({ type: 'publishing' });
            if (needsUpdate) {
              sidebarData.setPublishingTab('publishing');
            }
          }}
        >
          {needsUpdate && data?.myPermissionType === 'ADMIN' ? (
            <span
              css={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              data-testId="publish-notification"
            >
              <Dot size={8} noBorder position="relative" />
              Share
            </span>
          ) : (
            'Share'
          )}
        </Button>
      </div> */}
      </div>
    </>
  );
});

export default Topbar;

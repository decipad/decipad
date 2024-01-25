import { Meta, StoryFn } from '@storybook/react';
import { ComponentProps } from 'react';
import { NotebookTopbar } from './NotebookTopbar';
import { NotebookOptions, NotebookPublishingPopUp } from '../../organisms';
import {
  AIModeSwitch,
  NotebookPath,
  NotebookStatusDropdown,
} from '../../molecules';
import { Caret } from '../../icons';
import { UndoButtons } from './UndoButtons';

const notebookId = 'notebookId';
const notebookName = 'my notebook';
const workspaceId = 'workspace id';

// We can't import MenuItemButton from 'styles' without crashing storybook.
// pretty weird.
const customCss = {
  cursor: 'pointer',
  userSelect: 'none',
  'div em': {
    cursor: 'pointer',
    userSelect: 'none',
  },
};

const args: ComponentProps<typeof NotebookTopbar> = {
  NotebookOptions: (
    <NotebookOptions
      notebookId={notebookId}
      canDelete={false}
      permissionType="ADMIN"
      isArchived={false}
      workspaces={[]}
      trigger={
        <div css={customCss}>
          <NotebookPath concatName notebookName={notebookName} />
          <Caret variant="down" />
        </div>
      }
      notebookStatus={
        <NotebookStatusDropdown status="done" onChangeStatus={() => {}} />
      }
      actions={{
        onChangeStatus: () => {},
        onMoveToSection: () => {},
        onDeleteNotebook: () => {},
        onMoveToWorkspace: () => {},
        onDownloadNotebook: () => {},
        onDuplicateNotebook: async () => true,
        onUnarchiveNotebook: () => {},
        onDownloadNotebookHistory: () => {},
      }}
      creationDate={new Date()}
      workspaceId={workspaceId}
    />
  ),
  UndoButtons: (
    <UndoButtons
      canUndo={true}
      canRedo={true}
      isEmbed={false}
      onRedo={() => {}}
      onUndo={() => {}}
      onRevertChanges={() => {}}
    />
  ),
  AiModeSwitch: <AIModeSwitch value={false} onChange={() => {}} />,
  NotebookPublishing: (
    <NotebookPublishingPopUp
      notebookName={notebookName}
      workspaceId={workspaceId}
      hasPaywall={false}
      invitedUsers={[]}
      nrOfTeamMembers={1}
      manageTeamURL="abc"
      teamName="Decipad"
      isAdmin={true}
      snapshots={[]}
      notebookId={notebookId}
      isPublished={false}
      hasUnpublishedChanges={false}
      onUpdatePublish={async () => {}}
      onInvite={async () => {}}
      onChange={async () => {}}
      onRemove={async () => {}}
    />
  ),
  access: {
    isAuthenticated: true,
    isSharedNotebook: false,
    hasWorkspaceAccess: true,
    permissionType: 'ADMIN',
    isGPTGenerated: false,
  },
  actions: {
    onBack: () => {},
    onGalleryClick: () => {},
    onToggleSidebar: () => {},
    onTryDecipadClick: () => {},
    onClaimNotebook: () => {},
    isSidebarOpen: false,
  },
  authors: {
    adminName: 'Me',
    invitedUsers: [],
    isWriter: true,
  },
  isEmbed: false,
  status: 'done',
};

const TopbarWithOptions = () => <NotebookTopbar {...args} />;

export default {
  title: 'Templates / Notebook / Top Bar / Topbar',
  args,
} as Meta;

export const Normal: StoryFn<typeof args> = (props) => (
  <TopbarWithOptions {...props} />
);

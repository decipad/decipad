/* eslint decipad/css-prop-named-variable: 0 */
import { ClientEventsContext } from '@decipad/client-events';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useStripeCollaborationRules } from '@decipad/react-utils';
import { docs, workspaces } from '@decipad/routing';
import { isServerSideRendering } from '@decipad/support';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import uniqBy from 'lodash.uniqby';
import { useSession } from 'next-auth/react';
import {
  ComponentProps,
  FC,
  MouseEventHandler,
  useCallback,
  useContext,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { BehaviorSubject } from 'rxjs';
import { Button, IconButton, Link } from '../../atoms';
import { Cards, Deci, LeftArrowShort, SidebarOpen } from '../../icons';
import { BetaBadge, NotebookAvatars, NotebookPath } from '../../molecules';
import { NotebookPublishingPopUp } from '../../organisms';
import { cssVar, p13Bold, setCssVar, smallScreenQuery } from '../../primitives';
import { PermissionType } from '../../types';
import { Anchor } from '../../utils';

const topBarWrapperStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  rowGap: '8px',

  padding: '16px 0',
});

const leftSideStyles = css({
  flex: 1,

  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',

  display: 'flex',
  alignItems: 'center',
  gap: '6px',

  maxWidth: '450px',
});

const rightSideStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1em',
});

const hideForSmallScreenStyles = css({
  [smallScreenQuery]: {
    display: 'none',
  },
});

const linksStyles = css({
  display: 'flex',
  gap: '12px',
  height: '32px',
  backgroundColor: cssVar('buttonHoverBackground'),
  ':hover': {
    backgroundColor: cssVar('buttonHoverBackgroundHover'),
  },
  borderRadius: 6,
  justifyContent: 'center',
  alignItems: 'center',
  padding: '8px',
});
const helpLinkStyles = css(p13Bold);

const iconStyles = css({
  display: 'grid',
  height: '16px',
  width: '16px',
});

const VerticalDivider = () => (
  <div
    css={[
      {
        width: '1px',
        height: '100%',
        backgroundColor: cssVar('strongerHighlightColor'),
      },
      hideForSmallScreenStyles,
    ]}
  />
);

export type NotebookTopbarProps = Pick<
  ComponentProps<typeof NotebookAvatars>,
  'usersWithAccess' | 'usersFromTeam'
> &
  ComponentProps<typeof NotebookPublishingPopUp> & {
    permission?: PermissionType | null;
    userWorkspaces?: Array<{ id: string; name: string }>;
    workspace?: { id: string; name: string; isPremium?: boolean | null } | null;
    workspaceAccess?: PermissionType | null;
    isSharedNotebook?: boolean;
    onDuplicateNotebook?: () => void;
    onRevertChanges?: () => void;
    onRemove?: (userId: string) => Promise<void>;
    onInvite?: (email: string, permission: PermissionType) => Promise<void>;
    onChange?: (userId: string, permission: PermissionType) => Promise<void>;
    hasLocalChanges?: BehaviorSubject<boolean>;
    toggleSidebar?: MouseEventHandler<HTMLSpanElement>;
  };

export const NotebookTopbar = ({
  userWorkspaces,
  workspace,
  notebook,
  onDuplicateNotebook = noop,
  onRevertChanges = noop,
  usersWithAccess,
  usersFromTeam,
  permission,
  isSharedNotebook,
  workspaceAccess,
  hasLocalChanges: hasLocalChanges$,
  toggleSidebar,

  ...sharingProps
}: NotebookTopbarProps): ReturnType<FC> => {
  const { status: sessionStatus } = useSession();
  const isAdmin = permission === 'ADMIN';
  const isWriter = permission === 'ADMIN' || permission === 'WRITE';
  const allowInvitation =
    permission === 'ADMIN' && isFlagEnabled('SHARE_PAD_WITH_EMAIL');

  const clientEvent = useContext(ClientEventsContext);
  const onGalleryClick = useCallback(
    () =>
      clientEvent({
        type: 'action',
        action: 'notebook templates clicked',
      }),
    [clientEvent]
  );
  const onTryDecipadClick = useCallback(() => {
    clientEvent({
      type: 'action',
      action: 'try decipad',
    });
  }, [clientEvent]);

  const navigate = useNavigate();

  const workspaceName = isSharedNotebook
    ? 'Shared with me'
    : isWriter && workspace
    ? workspace?.name
    : undefined;

  const onBack = useCallback(() => {
    const redirectToWorkspace =
      workspace && workspaceAccess
        ? workspaces({}).workspace({
            workspaceId: workspace.id,
          }).$
        : null;

    const hasWorkspaces = userWorkspaces && userWorkspaces.length > 0;
    const redirectToShared =
      isSharedNotebook && hasWorkspaces
        ? workspaces({})
            .workspace({
              workspaceId: userWorkspaces[0].id,
            })
            .shared({}).$
        : null;

    if (redirectToWorkspace) {
      navigate(redirectToWorkspace);
    } else if (redirectToShared) {
      navigate(redirectToShared);
    } else {
      navigate('/w');
    }
  }, [navigate, workspace, userWorkspaces, workspaceAccess, isSharedNotebook]);

  const { canInvite } = useStripeCollaborationRules(
    usersWithAccess,
    usersFromTeam
  );

  const allUsers = uniqBy(
    [
      ...(usersFromTeam || []).map((user) => ({ ...user, isTeamMember: true })),
      ...(usersWithAccess || []),
    ],
    (access) => access.user.id
  );

  const isPremiumWorkspace = Boolean(workspace?.isPremium);
  const hasPaywall =
    isFlagEnabled('WORKSPACE_PREMIUM_FEATURES') &&
    !canInvite &&
    !isPremiumWorkspace;

  return (
    <div css={topBarWrapperStyles}>
      {/* Left side */}
      <div css={leftSideStyles}>
        {workspaceAccess || isSharedNotebook ? (
          <div css={{ width: '32px', display: 'grid' }}>
            <IconButton onClick={onBack}>
              <LeftArrowShort />
            </IconButton>
          </div>
        ) : (
          <span css={{ display: 'grid', height: '16px', width: '16px' }}>
            <Link href="https://decipad.com">
              <Deci />
            </Link>
          </span>
        )}
        <NotebookPath
          notebookName={
            isWriter ? notebook.name : 'Decipad — interactive notebook'
          }
          workspaceName={workspaceName}
          href={!isWriter ? 'https://decipad.com' : undefined}
        />
        <BetaBadge />
      </div>

      {/* Right side */}
      <div css={rightSideStyles}>
        {isWriter && (
          <div
            style={{
              display: 'flex',
              gap: '5px',
            }}
          >
            <div css={[linksStyles, hideForSmallScreenStyles]}>
              <em css={helpLinkStyles}>
                <Anchor
                  href={docs({}).page({ name: 'gallery' }).$}
                  // Analytics
                  onClick={onGalleryClick}
                >
                  <span
                    css={{
                      display: 'grid',
                      gridTemplateColumns: '1fr auto',
                      gap: '8px',
                      alignItems: 'center',
                    }}
                  >
                    <span css={iconStyles}>
                      <Cards />
                    </span>
                    Templates
                  </span>
                </Anchor>
              </em>
            </div>
          </div>
        )}
        {isWriter && <VerticalDivider />}
        <button
          css={css({
            width: '16px',
            height: '16px',
            borderRadius: 4,
            ...setCssVar('currentTextColor', cssVar('weakTextColor')),
            ':hover': {
              ...setCssVar('currentTextColor', cssVar('normalTextColor')),
            },
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
          })}
          onClick={toggleSidebar}
        >
          <SidebarOpen />
        </button>
        <NotebookAvatars
          allowInvitation={allowInvitation}
          isWriter={isWriter}
          allUsers={allUsers}
          notebook={notebook}
          {...sharingProps}
        />

        {sessionStatus === 'authenticated' ? (
          isAdmin && !isServerSideRendering() ? (
            <NotebookPublishingPopUp
              notebook={notebook}
              {...sharingProps}
              hasPaywall={hasPaywall}
              allUsers={allUsers}
              allowInvitation={allowInvitation}
              {...sharingProps}
            />
          ) : (
            <Button onClick={onDuplicateNotebook}>Duplicate notebook</Button>
          )
        ) : (
          <Button
            href="/"
            // Analytics
            onClick={onTryDecipadClick}
          >
            Try Decipad
          </Button>
        )}
      </div>
    </div>
  );
};

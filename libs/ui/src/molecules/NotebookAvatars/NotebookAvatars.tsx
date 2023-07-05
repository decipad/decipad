/* eslint decipad/css-prop-named-variable: 0 */
import { ClientEventsContext } from '@decipad/client-events';
import { isFlagEnabled } from '@decipad/feature-flags';
import {
  useStripeCollaborationRules,
  useWindowListener,
} from '@decipad/react-utils';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import uniqBy from 'lodash.uniqby';
import { FC, useCallback, useContext, useState } from 'react';
import { Avatar, Tooltip } from '../../atoms';
import { NotebookInvitationPopUp } from '../../organisms';
import {
  cssVar,
  p12Regular,
  p13Bold,
  p13Medium,
  setCssVar,
} from '../../primitives';
import { PermissionType } from '../../types';

export interface NotebookAvatar {
  isTeamMember?: boolean;
  user: {
    id: string;
    name: string;
    email?: string | null;
    image?: string | null;
    username?: string | null;
    onboarded?: boolean | null;
  };
  permission: PermissionType;
  onClick?: () => void;
}

const genRole = (permission: PermissionType) => {
  switch (permission) {
    case 'ADMIN':
      return 'Owner';
    case 'WRITE':
      return 'Can Edit';
    case 'READ':
      return 'View Only';
  }
};

const avatarsWrapperStyles = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  marginLeft: '8px',
  zIndex: 2,
});

const popupWrapperStyles = css({
  position: 'absolute',
  top: '42px',
  right: '-88px',
});

const avatarStyles = css({
  width: '28px',
  height: '28px',
  marginLeft: '-8px',
});

const plusAvatarStyles = css(p13Bold, {
  cursor: 'pointer',
});

const tooltipNameStyles = css({
  ...p13Medium,
  ...setCssVar('currentTextColor', cssVar('backgroundColor')),
  marginBottom: '3px',
});

const tooltipRoleStyles = css({
  ...p12Regular,
  ...setCssVar('currentTextColor', cssVar('highlightColor')),
});

export type NotebookAvatarsProps = {
  isWriter?: boolean;
  usersWithAccess?: NotebookAvatar[];
  usersFromTeam?: NotebookAvatar[];
  allowInvitation?: boolean;
  isPremiumWorkspace?: boolean;

  notebook: { id: string; name: string; snapshots?: { createdAt?: string }[] };
  onInvite?: (email: string, permission: PermissionType) => Promise<void>;
  onChange?: (userId: string, permission: PermissionType) => Promise<void>;
  onRemove?: (userId: string) => Promise<void>;
};

export const NotebookAvatars = ({
  isWriter,
  usersWithAccess = [],
  usersFromTeam = [],
  allowInvitation,
  isPremiumWorkspace,
  ...sharingProps
}: NotebookAvatarsProps): ReturnType<FC> => {
  const [showInvitePopup, setShowInvitePopup] = useState<boolean>(false);
  const clientEvent = useContext(ClientEventsContext);

  const { canInvite } = useStripeCollaborationRules(
    usersWithAccess,
    usersFromTeam
  );

  const allUsers = uniqBy(
    [
      ...usersFromTeam.map((user) => ({ ...user, isTeamMember: true })),
      ...usersWithAccess,
    ],
    (access) => access.user.id
  );

  const toggleInvitePopup = useCallback(() => {
    setShowInvitePopup(!showInvitePopup);
  }, [showInvitePopup]);

  const hasPaywall =
    isFlagEnabled('WORKSPACE_PREMIUM_FEATURES') &&
    !canInvite &&
    !isPremiumWorkspace;

  const handleClickOutside = useCallback(
    (ev: MouseEvent) => {
      const target = ev.target as HTMLElement;
      const isAvatarClick = target.closest('.notebook-avatars');
      const isPopupClick = target.closest('.notebook-invitation-popup');

      const isHtmlClick = target.tagName === 'HTML';
      const isPopoverClick = target.closest(
        '[data-radix-popper-content-wrapper]'
      );

      if (!isAvatarClick && !isPopupClick && !isPopoverClick && !isHtmlClick) {
        setShowInvitePopup(false);
      }
    },
    [setShowInvitePopup]
  );

  useWindowListener('click', showInvitePopup ? handleClickOutside : noop);

  const showHowMany = 3;
  const firstThree = allUsers.slice(0, showHowMany).reverse();
  const showPlus = allUsers.length > showHowMany;

  return (
    <>
      {allowInvitation && (
        <Tooltip
          trigger={
            <button
              key="invite"
              css={plusAvatarStyles}
              onClick={() => {
                toggleInvitePopup();
                clientEvent({
                  type: 'action',
                  action: 'click invite button',
                });
              }}
              data-testid="avatar-invite"
              className="notebook-avatars"
            >
              Share
            </button>
          }
          open={showInvitePopup ? false : undefined}
        >
          <div css={{ textAlign: 'center' }}>
            <p css={tooltipNameStyles}>Click to invite others</p>
          </div>
        </Tooltip>
      )}
      <div css={avatarsWrapperStyles}>
        {showPlus && (
          <div css={avatarStyles}>
            <Avatar
              name={`+${showHowMany - allUsers.length}`}
              greyedOut={true}
            />
          </div>
        )}
        {firstThree?.map((avatar, index) => {
          const email = avatar.user.email || avatar.user.name;

          return isWriter ? (
            <Tooltip
              key={index}
              trigger={
                <div css={avatarStyles}>
                  <Avatar
                    name={avatar.user.name}
                    email={email}
                    onClick={avatar.onClick}
                    useSecondLetter={false}
                  />
                </div>
              }
            >
              <div css={{ textAlign: 'center' }}>
                <p css={tooltipNameStyles}>{avatar.user.name}</p>
                <p css={tooltipRoleStyles}>{genRole(avatar.permission)}</p>
              </div>
            </Tooltip>
          ) : (
            <div key={index} css={avatarStyles}>
              <Avatar
                name={avatar.user.name}
                email={email}
                greyedOut={avatar.permission !== 'ADMIN'}
              />
            </div>
          );
        })}
        {showInvitePopup && (
          <div className="notebook-invitation-popup" css={popupWrapperStyles}>
            <NotebookInvitationPopUp
              hasPaywall={hasPaywall}
              usersWithAccess={allUsers}
              {...sharingProps}
            />
          </div>
        )}
      </div>
    </>
  );
};

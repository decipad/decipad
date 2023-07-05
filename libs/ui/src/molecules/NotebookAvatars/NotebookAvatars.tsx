/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { FC } from 'react';
import { Avatar, Tooltip } from '../../atoms';
import { cssVar, p12Regular, p13Medium, setCssVar } from '../../primitives';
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

const avatarStyles = css({
  width: '28px',
  height: '28px',
  marginLeft: '-8px',
});

export const tooltipNameStyles = css({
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
  allUsers?: NotebookAvatar[] | null;
  allowInvitation?: boolean;
  isPremiumWorkspace?: boolean;

  notebook: { id: string; name: string; snapshots?: { createdAt?: string }[] };
  onInvite?: (email: string, permission: PermissionType) => Promise<void>;
  onChange?: (userId: string, permission: PermissionType) => Promise<void>;
  onRemove?: (userId: string) => Promise<void>;
};

export const NotebookAvatars = ({
  isWriter,
  allUsers = [],
}: NotebookAvatarsProps): ReturnType<FC> => {
  const showHowMany = 3;
  const firstThree = allUsers.slice(0, showHowMany).reverse();
  const showPlus = allUsers.length > showHowMany;

  return (
    <div css={avatarsWrapperStyles}>
      {showPlus && (
        <div css={avatarStyles}>
          <Avatar name={`+${showHowMany - allUsers.length}`} greyedOut={true} />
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
    </div>
  );
};

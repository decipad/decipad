/* eslint decipad/css-prop-named-variable: 0 */
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC } from 'react';
import { NotebookAvatar } from '..';
import { p14Medium } from '../../primitives';
import { PermissionType } from '../../types';
import { CollabMemberOrTeam } from './CollabMemberOrTeam';

type CollabMembersRightsProps = {
  readonly usersWithAccess?: NotebookAvatar[] | null;
  readonly teamUsers?: NotebookAvatar[] | null;
  readonly teamName?: string;
  readonly manageTeamURL?: string;
  readonly onRemoveCollaborator?: (userId: string) => void;
  readonly onChangePermission?: (
    userId: string,
    permission: PermissionType
  ) => void;
  readonly disabled: boolean;
};

const groupStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

const horizontalGroupStyles = css(groupStyles, { flexDirection: 'row' });

const titleAndToggleStyles = css(horizontalGroupStyles, {
  justifyContent: 'space-between',
});

export const CollabMembersRights: FC<CollabMembersRightsProps> = ({
  usersWithAccess,
  teamName,
  teamUsers,
  manageTeamURL,
  onRemoveCollaborator = noop,
  onChangePermission = noop,
  disabled = false,
}) => {
  if (!usersWithAccess?.length) {
    return null;
  }

  const invitedUsers: NotebookAvatar[] = [];
  const activeUsers: NotebookAvatar[] = [];

  usersWithAccess.forEach((info) => {
    if (info.user?.emailValidatedAt == null) {
      invitedUsers.push(info);
    } else {
      activeUsers.push(info);
    }
  });

  const sortedUsersWithAccess = activeUsers.sort((a, b) => {
    return a.user && b.user ? a.user.name.localeCompare(b.user.name) : 0;
  });

  const sortedInvitedUsers = invitedUsers.sort((a, b) => {
    return a.user && b.user ? a.user.name.localeCompare(b.user.name) : 0;
  });

  return (
    <>
      {sortedInvitedUsers.length > 0 && (
        <>
          <div css={titleAndToggleStyles}>
            <p css={css(p14Medium)}>Pending</p>
          </div>

          <div css={groupStyles}>
            {sortedInvitedUsers.map((info) =>
              info.user ? (
                <CollabMemberOrTeam
                  key={info.user.id}
                  info={info}
                  disabled={disabled}
                  onRemoveCollaborator={onRemoveCollaborator}
                  onChangePermission={onChangePermission}
                />
              ) : null
            )}
          </div>
        </>
      )}

      {(sortedUsersWithAccess.length > 0 ||
        (teamName && teamUsers && teamUsers.length > 1)) && (
        <>
          <div css={titleAndToggleStyles}>
            <p css={css(p14Medium)}>Collaborators</p>
          </div>

          <div css={[groupStyles]}>
            {sortedUsersWithAccess.map((info) =>
              info.user ? (
                <CollabMemberOrTeam
                  key={info.user.id}
                  info={info}
                  disabled={disabled}
                  onRemoveCollaborator={onRemoveCollaborator}
                  onChangePermission={onChangePermission}
                />
              ) : null
            )}

            {teamName &&
              teamUsers &&
              teamUsers.length > 1 && ( // dont show unless theres at least two people
                <CollabMemberOrTeam
                  teamName={teamName}
                  disabled={disabled}
                  teamMembers={teamUsers.length}
                  manageTeamURL={manageTeamURL}
                />
              )}
          </div>
        </>
      )}
    </>
  );
};

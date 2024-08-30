/* eslint-disable no-param-reassign */
/* eslint decipad/css-prop-named-variable: 0 */
import { UserAccessMetaFragment } from '@decipad/graphql-client';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC } from 'react';
import { PermissionType } from '../../../types';
import { CollabMemberOrTeam } from './CollabMemberOrTeam';

type CollabMembersRightsProps = {
  readonly usersWithAccess?: UserAccessMetaFragment[] | null;
  readonly nrOfTeamMembers?: number | null;
  readonly teamName?: string;
  readonly manageTeamURL?: string;
  readonly onRemoveCollaborator?: (userId: string) => void;
  readonly onChangePermission?: (
    userId: string,
    permission: PermissionType
  ) => void;
  readonly disabled: boolean;
  readonly canInviteReaders?: boolean;
  readonly canInviteEditors?: boolean;
  readonly hasPaywall?: boolean;
};

const groupStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

export const CollabMembersRights: FC<CollabMembersRightsProps> = ({
  usersWithAccess,
  teamName,
  nrOfTeamMembers = 0,
  manageTeamURL,
  onRemoveCollaborator = noop,
  onChangePermission = noop,
  disabled = false,
  canInviteReaders,
  canInviteEditors,
  hasPaywall,
}) => {
  if (nrOfTeamMembers == null) {
    nrOfTeamMembers = 0;
  }
  if (!usersWithAccess?.length) {
    return null;
  }

  const sortedUsersWithAccess = usersWithAccess.sort((a, b) => {
    return a.user && b.user ? a.user.name.localeCompare(b.user.name) : 0;
  });

  return sortedUsersWithAccess.length > 0 ||
    (teamName && nrOfTeamMembers > 1) ? (
    <>
      <div css={[groupStyles]}>
        <CollabMemberOrTeam
          teamName={teamName}
          disabled={disabled}
          teamMembers={nrOfTeamMembers}
          manageTeamURL={manageTeamURL}
          canInviteReaders={canInviteReaders}
          canInviteEditors={canInviteEditors}
          hasPaywall={hasPaywall}
        />
        {sortedUsersWithAccess.map((info) =>
          info.user ? (
            <CollabMemberOrTeam
              key={info.user.id}
              info={info}
              disabled={disabled}
              onRemoveCollaborator={onRemoveCollaborator}
              onChangePermission={onChangePermission}
              canInviteReaders={canInviteReaders}
              canInviteEditors={canInviteEditors}
              hasPaywall={hasPaywall}
            />
          ) : null
        )}
      </div>
    </>
  ) : null;
};

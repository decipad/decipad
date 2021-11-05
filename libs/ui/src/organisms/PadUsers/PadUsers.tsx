import { FC } from 'react';
import { PadAvatar } from '../../molecules';

// eslint-disable-next-line no-shadow
export enum PermissionType {
  ADMIN = 'ADMIN',
  READ = 'READ',
  WRITE = 'WRITE',
}

export interface PadUser {
  user: {
    id: string;
    name: string;
  };
  permission: PermissionType | null;
}

export interface PadUsersProps {
  users: PadUser[];
  visible?: boolean;
}

export const PadUsers = ({
  users,
  visible = undefined,
}: PadUsersProps): ReturnType<FC> => {
  return (
    <div css={{ display: 'flex', alignItems: 'center' }}>
      {users.map((user) => (
        <PadAvatar
          key={user.user.name}
          name={user.user.name}
          permission={user.permission || 'VIEWER'}
          visible={visible}
        />
      ))}
    </div>
  );
};

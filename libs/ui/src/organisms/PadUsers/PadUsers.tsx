import { FC } from 'react';
import { PadAvatar } from '../../molecules';

export interface PadUser {
  name: string;
  permission: string;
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
          key={user.name}
          name={user.name}
          permission={user.permission}
          visible={visible}
        />
      ))}
    </div>
  );
};

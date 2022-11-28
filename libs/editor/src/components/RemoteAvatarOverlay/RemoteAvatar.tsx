import { Avatar } from '@decipad/ui';
import { Session } from 'next-auth';
import { FC } from 'react';

interface RemoteAvatarProps {
  cursor: {
    data: Session;
  };
}

export const RemoteAvatar: FC<RemoteAvatarProps> = ({ cursor }) => {
  const {
    data: { user },
  } = cursor;
  return (user?.name && <Avatar name={user.name} />) || null;
};

import { cursorStore } from '@decipad/editor-plugins';
import { ComponentProps, FC } from 'react';
import { RemoteAvatar } from './RemoteAvatar';

export const RemoteAvatarOverlay: FC = () => {
  const cursors = cursorStore.use.cursors();
  return (
    <>
      {Object.entries(cursors)
        .filter(([cursorName]) => cursorName !== 'drag')
        .map(([, cursor]) => (
          <RemoteAvatar
            cursor={cursor as ComponentProps<typeof RemoteAvatar>['cursor']}
          />
        ))}
    </>
  );
};

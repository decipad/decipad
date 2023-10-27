import { RemoteAvatarOverlay as UIRemoteAvatarOverlay } from '@decipad/ui';
import { ErrorBoundary } from '@sentry/react';
import { ComponentProps, FC, RefObject } from 'react';
import { RemoteAvatar } from './RemoteAvatar';
import { useCursors } from '../../hooks';

interface RemoteAvatarOverlayProps {
  containerRef: RefObject<HTMLElement>;
  tabIndex: number;
}

export const RemoteAvatarOverlay: FC<RemoteAvatarOverlayProps> = ({
  containerRef,
}) => {
  const cursors = useCursors();

  return (
    <UIRemoteAvatarOverlay>
      {Object.entries(cursors).map(([key, cursor]) => (
        <ErrorBoundary key={key}>
          <RemoteAvatar
            key={key}
            containerRef={containerRef}
            cursor={cursor as ComponentProps<typeof RemoteAvatar>['cursor']}
          />
        </ErrorBoundary>
      ))}
    </UIRemoteAvatarOverlay>
  );
};

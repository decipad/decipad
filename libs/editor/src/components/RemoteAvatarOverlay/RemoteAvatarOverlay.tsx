import { cursorStore } from '@decipad/react-contexts';
import { RemoteAvatarOverlay as UIRemoteAvatarOverlay } from '@decipad/ui';
import { ErrorBoundary } from '@sentry/react';
import { FC, RefObject } from 'react';
import { RemoteAvatar } from './RemoteAvatar';

interface RemoteAvatarOverlayProps {
  containerRef: RefObject<HTMLElement>;
  tabIndex: number;
}

export const RemoteAvatarOverlay: FC<RemoteAvatarOverlayProps> = ({
  containerRef,
  tabIndex,
}) => {
  const cursors = cursorStore.use.userCursors()
    .filter((c) => c.selection.anchor.path[0] === tabIndex)
    .map((c) => ({
      ...c,
      selection: {
        anchor: {
          path: c.selection.anchor.path.slice(1),
          offset: c.selection.anchor.offset,
        },
        focus: {
          path: c.selection.focus.path.slice(1),
          offset: c.selection.focus.offset,
        },
      },
    }));

  return (
    <UIRemoteAvatarOverlay>
      {Object.entries(cursors)
        .filter(([cursorName]) => cursorName !== 'drag')
        .map(([key, cursor]) => (
          <ErrorBoundary key={key}>
            <RemoteAvatar
              key={key}
              containerRef={containerRef}
              cursor={cursor}
            />
          </ErrorBoundary>
        ))}
    </UIRemoteAvatarOverlay>
  );
};

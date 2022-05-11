import { docs, workspaces } from '@decipad/routing';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { useSession } from 'next-auth/client';
import { ComponentProps, FC, useContext, useEffect, useState } from 'react';
import { BehaviorSubject } from 'rxjs';
import { ClientEventsContext } from '../../../../client-events/src';
import { Button, IconButton } from '../../atoms';
import { LeftArrow } from '../../icons';
import { NotebookAvatars, NotebookPath } from '../../molecules';
import { NotebookSharingPopUp } from '../../organisms';
import { cssVar, p14Medium, smallestDesktop } from '../../primitives';
import { PermissionType } from '../../types';
import { Anchor } from '../../utils';

const mediumScreenQuery = `@media (min-width: ${smallestDesktop.portrait.width}px)`;

const fixedStyles = css({
  [mediumScreenQuery]: {
    backgroundColor: cssVar('backgroundColor'),
    top: 0,
    right: 0,
    left: 0,
    padding: '0 32px',
    height: '66px',
    position: 'fixed',
    zIndex: 1,
    overflow: 'hidden',
  },
});

const wrapperStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  flexWrap: 'nowrap',
  rowGap: '8px',

  padding: '16px 0',

  borderBottom: '1px solid',
  borderColor: cssVar('highlightColor'),
});

const leftSideStyles = css({
  flexGrow: 999,

  display: 'flex',
  alignItems: 'center',
  gap: '6px',
});

const rightSideStyles = css({
  flexGrow: 1,

  display: 'grid',
  gridTemplateColumns: '1fr max-content max-content',
  alignItems: 'center',
  gap: '1rem',
  marginRight: '-1rem',
});

const smallScreenQuery = `@media (max-width: ${smallestDesktop.portrait.width}px)`;
const linksStyles = css({
  display: 'flex',
  gap: '12px',
  [smallScreenQuery]: {
    display: 'none',
  },
});
const helpLinkStyles = css(p14Medium);

export type NotebookTopbarProps = Pick<
  ComponentProps<typeof NotebookPath>,
  'workspace'
> &
  Pick<ComponentProps<typeof NotebookAvatars>, 'usersWithAccess'> &
  ComponentProps<typeof NotebookSharingPopUp> & {
    permission: PermissionType;

    onDuplicateNotebook?: () => void;
    onRevertChanges?: () => void;
    hasLocalChanges?: BehaviorSubject<boolean>;
  };

export const NotebookTopbar = ({
  workspace,
  notebook,
  onDuplicateNotebook = noop,
  onRevertChanges = noop,
  usersWithAccess,
  permission,
  hasLocalChanges: hasLocalChanges$,
  ...sharingProps
}: NotebookTopbarProps): ReturnType<FC> => {
  const [session] = useSession();
  const isWriter = permission === 'ADMIN' || permission === 'WRITE';
  const clientEvent = useContext(ClientEventsContext);
  const [hasLocalChanges, setHasLocalChanges] = useState(false);
  useEffect(() => {
    const subscription = hasLocalChanges$?.subscribe(setHasLocalChanges);
    return () => {
      subscription?.unsubscribe();
    };
  }, [hasLocalChanges$]);

  return (
    <div css={fixedStyles}>
      <div css={wrapperStyles}>
        {/* Left side */}
        <div css={leftSideStyles}>
          {isWriter && (
            <div css={{ width: '32px', display: 'grid' }}>
              <IconButton
                href={workspaces({}).workspace({ workspaceId: workspace.id }).$}
              >
                <LeftArrow />
              </IconButton>
            </div>
          )}
          <NotebookPath
            isWriter={isWriter}
            workspace={workspace}
            notebookName={notebook.name}
          />
        </div>

        {/* Right side */}
        <div css={rightSideStyles}>
          {isWriter && (
            <div css={linksStyles}>
              <em css={helpLinkStyles}>
                <Anchor
                  href={docs({}).page({ name: 'get-inspiration' }).$}
                  // Analytics
                  onClick={() =>
                    clientEvent({
                      type: 'action',
                      action: 'notebook get inspiration link clicked',
                    })
                  }
                >
                  Get Inspiration
                </Anchor>
              </em>
              <em css={helpLinkStyles}>
                <Anchor
                  href={docs({}).$}
                  // Analytics
                  onClick={() =>
                    clientEvent({
                      type: 'action',
                      action: 'notebook help link clicked',
                    })
                  }
                >
                  Need help?
                </Anchor>
              </em>
            </div>
          )}
          <NotebookAvatars usersWithAccess={usersWithAccess} />

          {!isWriter && hasLocalChanges && (
            <Button onClick={() => onRevertChanges()}>Revert changes</Button>
          )}

          {session?.user &&
            (isWriter ? (
              <NotebookSharingPopUp notebook={notebook} {...sharingProps} />
            ) : (
              <Button
                href="https://rcagp49qi5w.typeform.com/to/i8uXYEtd"
                // Analytics
                onClick={() =>
                  clientEvent({
                    type: 'action',
                    action: 'try decipad',
                  })
                }
              >
                Try Decipad
              </Button>
            ))}
        </div>
      </div>
    </div>
  );
};

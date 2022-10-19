import { docs, workspaces } from '@decipad/routing';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { ComponentProps, FC, useContext, useEffect, useState } from 'react';
import { BehaviorSubject } from 'rxjs';
import {
  OverrideWritableContext,
  CreatingAccountContext,
} from '@decipad/react-contexts';
import { ClientEventsContext } from '@decipad/client-events';
import { Button, Heading2, IconButton, Paragraph } from '../../atoms';
import { Deci, LeftArrow, Sheet } from '../../icons';
import { BetaBadge, NotebookAvatars, NotebookPath } from '../../molecules';
import { NotebookSharingPopUp } from '../../organisms';
import {
  cssVar,
  grey200,
  grey50,
  p14Medium,
  smallestDesktop,
} from '../../primitives';
import { PermissionType } from '../../types';
import { Anchor } from '../../utils';

const smallScreenQuery = `@media (max-width: ${smallestDesktop.portrait.width}px)`;

const wrapperStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  rowGap: '8px',

  padding: '16px 0',

  borderBottom: '1px solid',
  borderColor: cssVar('highlightColor'),
});

const leftSideStyles = css({
  flex: 1,

  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',

  display: 'flex',
  alignItems: 'center',
  gap: '6px',

  maxWidth: '450px',
});

const rightSideStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
});

const hideForSmallScreenStyles = css({
  [smallScreenQuery]: {
    display: 'none',
  },
});

const linksStyles = css({
  display: 'flex',
  gap: '12px',
});
const helpLinkStyles = css(p14Medium);

const iconStyles = css({
  display: 'grid',
  height: '16px',
  width: '16px',
});

const VerticalDivider = () => (
  <div
    css={[
      {
        width: '1px',
        height: '100%',
        backgroundColor: cssVar('strongerHighlightColor'),
      },
      hideForSmallScreenStyles,
    ]}
  />
);

export type NotebookTopbarProps = Pick<
  ComponentProps<typeof NotebookAvatars>,
  'usersWithAccess'
> &
  ComponentProps<typeof NotebookSharingPopUp> & {
    permission?: PermissionType | null;
    workspace?: { id: string; name: string } | null;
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
  const isWriter = permission === 'ADMIN' || permission === 'WRITE';
  const clientEvent = useContext(ClientEventsContext);
  const { setCreatingAccount } = useContext(CreatingAccountContext);
  const [hasLocalChanges, setHasLocalChanges] = useState(false);
  useEffect(() => {
    const subscription = hasLocalChanges$?.subscribe(setHasLocalChanges);
    return () => {
      subscription?.unsubscribe();
    };
  }, [hasLocalChanges$]);

  const { setOverrideWritable, overrideWritable } = useContext(
    OverrideWritableContext
  );

  return (
    <div css={wrapperStyles}>
      {/* Left side */}
      <div css={leftSideStyles}>
        {isWriter && workspace ? (
          <div css={{ width: '32px', display: 'grid' }}>
            <IconButton
              href={workspaces({}).workspace({ workspaceId: workspace.id }).$}
            >
              <LeftArrow />
            </IconButton>
          </div>
        ) : (
          <span css={{ display: 'grid', height: '16px', width: '16px' }}>
            <Deci />
          </span>
        )}
        <NotebookPath
          notebookName={
            isWriter ? notebook.name : 'Decipad — interactive notebook'
          }
          workspaceName={isWriter ? workspace?.name : undefined}
        />
        <BetaBadge />
      </div>

      {/* Right side */}
      <div css={rightSideStyles}>
        {isWriter && (
          <div css={[linksStyles, hideForSmallScreenStyles]}>
            <em css={helpLinkStyles}>
              <Anchor
                href={docs({}).page({ name: 'examples' }).$}
                // Analytics
                onClick={() =>
                  clientEvent({
                    type: 'action',
                    action: 'notebook get inspiration link clicked',
                  })
                }
              >
                <span
                  css={{
                    display: 'grid',
                    gridTemplateColumns: '1fr auto',
                    gap: '4px',
                    alignItems: 'center',
                  }}
                >
                  <span css={iconStyles}>
                    <Sheet />
                  </span>{' '}
                  Gallery
                </span>
              </Anchor>
            </em>
          </div>
        )}
        {isWriter && <VerticalDivider />}
        {false && (
          <NotebookAvatars
            isWriter={isWriter}
            usersWithAccess={usersWithAccess}
          />
        )}
        {true && (
          <Button
            onClick={() => {
              setCreatingAccount(true);
            }}
          >
            Sign up
          </Button>
        )}

        {!isWriter && hasLocalChanges && (
          <Button onClick={() => onRevertChanges()}>Revert changes</Button>
        )}

        {overrideWritable ? (
          <SaveNotebook
            onSave={() => {
              setCreatingAccount(true);
              clientEvent({
                type: 'action',
                action: 'playground notebook saved',
              });
            }}
          />
        ) : isWriter ? (
          <NotebookSharingPopUp notebook={notebook} {...sharingProps} />
        ) : (
          <EditNotebook
            onEdit={() => {
              setOverrideWritable(true);
              clientEvent({
                type: 'action',
                action: 'shared notebook edited',
              });
            }}
          />
        )}
      </div>
    </div>
  );
};

const EditNotebook: React.FC<{ onEdit(): void }> = ({ onEdit }) => {
  return (
    <div
      css={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 80,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: grey50.rgb,
        borderTop: `1px solid ${grey200.rgb}`,
        // AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
      }}
    >
      <div>
        <Heading2 Heading="h3">Experiment with this notebook</Heading2>
        {/* <Paragraph>
          This is a placeholder text, please fill in the gaps later. TODO:
        </Paragraph> */}
      </div>

      <div
        css={{
          flex: 0,
          width: 'fit-content',
          minWidth: '178px',
          marginLeft: '24px',
        }}
      >
        <Button onClick={onEdit} type="primaryBrand" size="extraLarge">
          Open in playground
        </Button>
      </div>
    </div>
  );
};

const SaveNotebook: React.FC<{ onSave(): void }> = ({ onSave }) => {
  return (
    <div
      css={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 80,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: grey50.rgb,
        borderTop: `1px solid ${grey200.rgb}`,
        // AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
      }}
    >
      <div>
        {/* <Heading2 Heading="h3">Play with editor</Heading2> */}
        <Paragraph>
          This is a placeholder text, please fill in the gaps later. TODO:
        </Paragraph>
      </div>

      <div
        css={{
          flex: 0,
          width: 'fit-content',
          minWidth: '178px',
          marginLeft: '24px',
        }}
      >
        <Button onClick={onSave} type="primaryBrand" size="extraLarge">
          Save this notebook
        </Button>
      </div>
    </div>
  );
};

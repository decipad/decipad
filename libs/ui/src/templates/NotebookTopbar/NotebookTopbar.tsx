import { docs } from '@decipad/routing';
import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { Button, IconButton } from '../../atoms';
import { LeftArrow } from '../../icons';
import { NotebookPath } from '../../molecules';
import { NotebookSharingPopUp, NotebookUsers } from '../../organisms';
import { cssVar, p14Medium } from '../../primitives';
import { Anchor, noop } from '../../utils';

const topbarWrapperStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid',
  borderColor: cssVar('highlightColor'),
  paddingBottom: '16px',
});

const topbarLeftSideStyles = css({
  height: '32px',
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(32px, auto))',
  gap: '1rem',
});

const topbarRightSideStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
});

const helpButtonStyles = css(p14Medium, {
  marginRight: '32px',
});

export type NotebookTopbarProps = Pick<
  ComponentProps<typeof NotebookPath>,
  'workspaceName' | 'notebookName'
> &
  Pick<ComponentProps<typeof NotebookUsers>, 'users'> & {
    workspaceHref: string;
    permission?: string | null;
    link: string;
    onToggleShare?: () => void;
  };

export const NotebookTopbar = ({
  workspaceName,
  notebookName,
  users,
  permission,
  onToggleShare = noop,
  link,
  workspaceHref,
}: NotebookTopbarProps): ReturnType<FC> => {
  const isAdmin = permission === 'ADMIN';
  const isNotUser = permission === 'READ';
  return (
    <div css={topbarWrapperStyles}>
      {/* Left side */}
      <div css={topbarLeftSideStyles}>
        {isAdmin && (
          <IconButton href={workspaceHref}>
            <LeftArrow />
          </IconButton>
        )}
        <NotebookPath
          workspaceName={workspaceName}
          notebookName={notebookName}
          workspaceHref={workspaceHref}
        />
      </div>

      {/* Right side */}
      <div css={topbarRightSideStyles}>
        {!isNotUser && (
          <>
            <Anchor href={docs({}).$} css={helpButtonStyles}>
              Need help?
            </Anchor>
            <NotebookUsers users={users} />
          </>
        )}
        {isAdmin && (
          <NotebookSharingPopUp onToggleShare={onToggleShare} link={link} />
        )}
        {isNotUser && (
          <Button>
            <Anchor href="/">Try Decipad</Anchor>
          </Button>
        )}
      </div>
    </div>
  );
};

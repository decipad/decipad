import { docs } from '@decipad/routing';
import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { IconButton } from '../../atoms';
import { LeftArrow } from '../../icons';
import { NotebookAvatars, NotebookPath } from '../../molecules';
import { NotebookSharingPopUp } from '../../organisms';
import { p14Medium } from '../../primitives';
import { Anchor, noop } from '../../utils';

const topbarWrapperStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
});

const topbarLeftSideStyles = css({
  height: '32px',
  display: 'grid',
  gridTemplateColumns: '32px auto',
  gap: '1rem',
});

const topbarRightSideStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
});

const helpButtonStyles = css(p14Medium, {
  marginRight: '16px',
});

export type NotebookTopbarProps = Pick<
  ComponentProps<typeof NotebookPath>,
  'workspaceName' | 'notebookName'
> &
  Pick<ComponentProps<typeof NotebookAvatars>, 'avatars'> & {
    workspaceHref: string;
    isAdmin: boolean;
    link: string;
    onToggleShare?: () => void;
  };

export const NotebookTopbar = ({
  workspaceName,
  notebookName,
  isAdmin,
  onToggleShare = noop,
  avatars,
  link,
  workspaceHref,
}: NotebookTopbarProps): ReturnType<FC> => {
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
        <Anchor href={docs({}).$} css={helpButtonStyles}>
          Need help?
        </Anchor>
        <NotebookAvatars avatars={avatars} />
        {isAdmin && (
          <NotebookSharingPopUp onToggleShare={onToggleShare} link={link} />
        )}
      </div>
    </div>
  );
};

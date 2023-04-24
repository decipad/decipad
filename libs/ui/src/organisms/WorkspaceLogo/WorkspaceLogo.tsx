import { workspaces } from '@decipad/routing';
import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { WorkspaceMenu } from '..';
import { Deci, Settings } from '../../icons';
import { p14Bold } from '../../primitives';
import { Anchor } from '../../utils';

type WorkspaceLogoProps = ComponentProps<typeof WorkspaceMenu>;

export const WorkspaceLogo = (props: WorkspaceLogoProps): ReturnType<FC> => {
  const activeWorkspaceRoute = workspaces({}).workspace({
    workspaceId: props.activeWorkspace.id,
  });
  return (
    <div css={containerStyles}>
      <span css={nameStyles}>
        <span css={deciIconStyles}>
          <Deci />
        </span>
        <strong>Decipad</strong>
      </span>
      <Anchor href={activeWorkspaceRoute.edit({}).$} css={settingsIconStyles}>
        <Settings />
      </Anchor>
    </div>
  );
};

const containerStyles = css({
  position: 'relative',
  display: 'flex',
  padding: '8px',
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
  justifyContent: 'space-between',
});

const nameStyles = css(p14Bold, {
  maxWidth: '200px',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

const deciIconStyles = css({
  height: '14px',
  width: '14px',
  display: 'inline-block',
  marginRight: '8px',
  marginBottom: '-2px',
});

const settingsIconStyles = css({
  height: '16px',
  width: '16px',
  float: 'right',
});

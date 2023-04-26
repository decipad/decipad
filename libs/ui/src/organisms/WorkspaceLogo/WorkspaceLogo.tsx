import { workspaces } from '@decipad/routing';
import { useActiveElement } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { ComponentProps, FC, useCallback, useState } from 'react';
import { WorkspaceMenu } from '..';
import { Deci, Settings } from '../../icons';
import { cssVar, p14Bold, mediumShadow } from '../../primitives';
import { Anchor } from '../../utils';

type WorkspaceLogoProps = ComponentProps<typeof WorkspaceMenu>;

export const WorkspaceLogo = (props: WorkspaceLogoProps): ReturnType<FC> => {
  const activeWorkspaceRoute = workspaces({}).workspace({
    workspaceId: props.activeWorkspace.id,
  });

  const [menuIsVisible, setMenuIsVisible] = useState(false);

  const showMenu = useCallback(
    () => setMenuIsVisible(true),
    [setMenuIsVisible]
  );
  const hideMenu = useCallback(
    () => setMenuIsVisible(false),
    [setMenuIsVisible]
  );

  const { onCreateWorkspace } = props;
  const menuRef = useActiveElement(hideMenu);

  const createWorkspaceAndHideMenu = useCallback(() => {
    hideMenu();
    onCreateWorkspace?.();
  }, [onCreateWorkspace, hideMenu]);

  return (
    <>
      {menuIsVisible && (
        <div css={workspaceSelectorStyles} ref={menuRef}>
          <WorkspaceMenu
            Heading="h1"
            allWorkspaces={props.allWorkspaces}
            onCreateWorkspace={createWorkspaceAndHideMenu}
            onClose={hideMenu}
            activeWorkspace={props.activeWorkspace}
          />
        </div>
      )}
      <div css={containerStyles}>
        <span css={nameStyles} onClick={showMenu}>
          <span css={deciIconStyles}>
            <Deci />
          </span>
          <strong>{props.activeWorkspace.name}</strong>
        </span>
        <Anchor href={activeWorkspaceRoute.edit({}).$} css={settingsIconStyles}>
          <Settings />
        </Anchor>
      </div>
    </>
  );
};

const workspaceSelectorStyles = css({
  position: 'absolute',
  minWidth: '256px',
  width: 'max-content',
  maxWidth: '50vw',
  top: '48px',
  left: '8px',
  zIndex: 2,
  boxShadow: `0px 3px 24px -4px ${mediumShadow.rgba}`,
});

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
  backgroundColor: cssVar('highlightColor'),
  borderRadius: '4px',
  padding: '2px 4px',
  marginLeft: '-4px',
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

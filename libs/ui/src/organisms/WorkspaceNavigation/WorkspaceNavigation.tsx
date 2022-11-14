import { isFlagEnabled } from '@decipad/feature-flags';
import { docs, workspaces } from '@decipad/routing';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC } from 'react';
import { Divider, NavigationItem } from '../../atoms';
import { Chat, Delete, Docs, Folder, Globe, Settings } from '../../icons';
import { NavigationList } from '../../molecules';

const styles = (flagEnabled: boolean) =>
  css({
    display: 'grid',
    gridTemplateRows: `auto ${flagEnabled ? 'auto' : ''} 1fr auto auto auto`,
  });

const itemTextStyles = css({ padding: '8px 0' });

interface WorkspaceNavigationProps {
  readonly activeWorkspace: { readonly id: string };
}
export const WorkspaceNavigation = ({
  activeWorkspace,
}: WorkspaceNavigationProps): ReturnType<FC> => {
  const activeWorkspaceRoute = workspaces({}).workspace({
    workspaceId: activeWorkspace.id,
  });
  return (
    <nav css={styles(isFlagEnabled('COLOR_SIDEBAR'))}>
      <NavigationList>
        <NavigationItem exact href={activeWorkspaceRoute.$} icon={<Folder />}>
          <span css={itemTextStyles}>All Notebooks</span>
        </NavigationItem>
        {isFlagEnabled('COLOR_SIDEBAR')
          ? [
              <NavigationItem icon={<Folder />} onClick={noop}>
                <span css={itemTextStyles}>Private</span>
              </NavigationItem>,
              <NavigationItem icon={<Globe />} onClick={noop}>
                <span css={itemTextStyles}>Published</span>
              </NavigationItem>,
              <NavigationItem icon={<Delete />} onClick={noop}>
                <span css={itemTextStyles}>Archived</span>
              </NavigationItem>,
            ]
          : null}
      </NavigationList>

      {isFlagEnabled('COLOR_SIDEBAR') ? (
        [
          <div role="presentation" css={{ padding: '12px 0' }}>
            <Divider />
          </div>,
          <NavigationList>
            <NavigationItem icon={<Folder />} onClick={noop}>
              <span css={itemTextStyles}>Blue</span>
            </NavigationItem>
          </NavigationList>,
        ]
      ) : (
        <div role="presentation" css={{ padding: '12px 0' }}>
          <Divider />
        </div>
      )}

      <NavigationList>
        <NavigationItem href={docs({}).$} icon={<Docs />}>
          <span css={itemTextStyles}>Documentation</span>
        </NavigationItem>
        <NavigationItem href="https://feedback.decipad.com" icon={<Chat />}>
          <span css={itemTextStyles}>Feedback</span>
        </NavigationItem>
      </NavigationList>
      <div role="presentation" css={{ padding: '3px 0' }}>
        <Divider />
      </div>
      <NavigationList>
        <NavigationItem
          href={activeWorkspaceRoute.edit({}).$}
          icon={<Settings />}
        >
          <span css={itemTextStyles}>Settings</span>
        </NavigationItem>
      </NavigationList>
    </nav>
  );
};

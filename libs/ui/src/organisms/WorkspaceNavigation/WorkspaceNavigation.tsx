import { isFlagEnabled } from '@decipad/feature-flags';
import { useThemeFromStore } from '@decipad/react-contexts';
import { docs, workspaces } from '@decipad/routing';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, useContext } from 'react';
import { ClientEventsContext } from '@decipad/client-events';
import { Divider, NavigationItem } from '../../atoms';
import { Dot } from '../../atoms/Dot/Dot';
import {
  Archive,
  Chat,
  Docs,
  Folder,
  FolderCross,
  Globe,
  Settings,
} from '../../icons';
import { NavigationList } from '../../molecules';
import { cssVar, p13Medium } from '../../primitives';
import { swatchesThemed, swatchNames } from '../../utils';

const workspaceNavContainerStyles = (flagEnabled: boolean) =>
  css({
    display: 'grid',
    gridTemplateRows: `auto ${
      flagEnabled ? 'auto auto' : ''
    } auto 1fr auto auto auto`,
  });

const itemTextStyles = css({ padding: '8px 0' });
const hrStyles = css({
  padding: '12px 0',
  transform: 'translateX(-15px)',
  width: 'calc(100% + 30px)',
  hr: {
    boxShadow: `0 0 0 0.5px ${cssVar('borderColor')}`,
  },
});

const iconLink = (
  <svg
    css={{
      float: 'right',
      marginTop: '1px',
      marginLeft: '1px',
      '&:hover': {
        visibility: 'hidden',
      },
    }}
    width="15"
    height="15"
    viewBox="0 0 15 15"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M3.58057 12.6694L10.2981 5.95192"
      stroke={cssVar('weakerTextColor')}
      stroke-width="1.4"
      stroke-linecap="round"
    />
    <path
      d="M12.4194 4.43079V9.45333C12.4194 9.98787 11.7731 10.2556 11.3952 9.87759L6.37263 4.85505C5.99465 4.47707 6.26235 3.83079 6.79689 3.83079L11.8194 3.83079C12.1508 3.83079 12.4194 4.09942 12.4194 4.43079Z"
      fill={cssVar('weakerTextColor')}
    />
  </svg>
);

interface WorkspaceNavigationProps {
  readonly activeWorkspace: { readonly id: string };
}
export const WorkspaceNavigation = ({
  activeWorkspace,
}: WorkspaceNavigationProps): ReturnType<FC> => {
  const activeWorkspaceRoute = workspaces({}).workspace({
    workspaceId: activeWorkspace.id,
  });
  const sectionsEnabled = isFlagEnabled('COLOR_SIDEBAR') && false;
  const [darkTheme] = useThemeFromStore();
  const baseSwatches = swatchesThemed(darkTheme);

  const clientEvent = useContext(ClientEventsContext);

  return (
    <nav css={workspaceNavContainerStyles(sectionsEnabled)}>
      <NavigationList key={0}>
        <NavigationItem
          exact
          key={0}
          href={activeWorkspaceRoute.$}
          icon={<Folder />}
        >
          <span css={itemTextStyles}>All Notebooks</span>
        </NavigationItem>

        <NavigationItem
          key={1}
          icon={<FolderCross />}
          href={activeWorkspaceRoute.privateNotebooks({}).$}
        >
          <span css={itemTextStyles}>Private</span>
        </NavigationItem>
        <NavigationItem
          key={2}
          icon={<Globe />}
          href={activeWorkspaceRoute.published({}).$}
        >
          <span css={itemTextStyles}>Published</span>
        </NavigationItem>
        <NavigationItem
          key={3}
          icon={<Archive />}
          href={activeWorkspaceRoute.archived({}).$}
        >
          <span css={itemTextStyles}>Archived</span>
        </NavigationItem>
      </NavigationList>
      <div key="div-0" role="presentation" css={hrStyles}>
        <Divider />
      </div>

      {sectionsEnabled
        ? [
            <div
              role="presentation"
              css={css(p13Medium, {
                padding: '12px 0',
                color: cssVar('weakerTextColor'),
              })}
            >
              Sections
            </div>,
            <NavigationList key={1}>
              {swatchNames.map((color, i) => (
                <NavigationItem
                  key={i}
                  href={
                    activeWorkspaceRoute.section({
                      sectionId: color.toString(),
                    }).$
                  }
                  icon={
                    <Dot color={baseSwatches[color]} size={15} variant={true} />
                  }
                  backgroundColor={baseSwatches[color]}
                  ellipsisClick={noop}
                >
                  <span css={itemTextStyles}>{color}</span>
                </NavigationItem>
              ))}
            </NavigationList>,
          ]
        : null}
      <div></div>
      <NavigationList key={2}>
        <NavigationItem
          href={docs({}).$}
          key={0}
          icon={<Docs />}
          onClick={() =>
            clientEvent({
              type: 'action',
              action: 'visit docs',
            })
          }
        >
          <span css={itemTextStyles}>Documentation {iconLink}</span>
        </NavigationItem>
        <NavigationItem
          key={1}
          icon={<Chat />}
          onClick={() =>
            clientEvent({
              type: 'action',
              action: 'send feedback',
            })
          }
        >
          <span css={itemTextStyles}>Feedback</span>
        </NavigationItem>
      </NavigationList>
      <div key="div-1" role="presentation" css={hrStyles}>
        <Divider />
      </div>
      <NavigationList key={3}>
        <NavigationItem
          key={0}
          href={activeWorkspaceRoute.edit({}).$}
          icon={<Settings />}
        >
          <span css={itemTextStyles}>Workspace settings</span>
        </NavigationItem>
      </NavigationList>
    </nav>
  );
};

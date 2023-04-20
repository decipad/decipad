import { css } from '@emotion/react';
import { useThemeFromStore } from '@decipad/react-contexts';
import { useActiveElement } from '@decipad/react-utils';
import { useState, ComponentProps } from 'react';
import { ThemePicker } from '../../atoms';
import { AccountAvatar } from '../../molecules';
import {
  AccountMenu,
  WorkspaceSelector,
  WorkspaceNavigation,
  WorkspaceOptions,
} from '..';
import { smallScreenQuery } from '../../primitives';

type DashboardSidebarProps = ComponentProps<typeof WorkspaceOptions> &
  Pick<ComponentProps<typeof AccountAvatar>, 'name'> &
  ComponentProps<typeof AccountMenu> &
  Pick<
    ComponentProps<typeof WorkspaceNavigation>,
    'onDeleteSection' | 'onCreateSection' | 'onUpdateSection' | 'showFeedback'
  > & {
    readonly onPointerEnter?: () => void;
  };

export const WorkspaceSwitcher: React.FC<DashboardSidebarProps> = ({
  onPointerEnter,
  name,
  email,
  onLogout,
  onOpenSettings,
  ...props
}) => {
  const [darkTheme, setDarkTheme] = useThemeFromStore();
  const [openMenu, setOpenMenu] = useState(false);

  const ref = useActiveElement(() => {
    setOpenMenu(false);
  });

  return (
    <div css={workspaceSwitcherStyles}>
      <div css={workspaceSwitcherFlexyStyles}>
        <WorkspaceSelector {...props}></WorkspaceSelector>
        <div css={themeSwitcherAndConfigStyles}>
          <div
            css={{
              display: 'flex',
              flexDirection: 'column',
              flexWrap: 'nowrap',
              alignItems: 'center',
              gap: 32,
            }}
          >
            <ThemePicker
              active={darkTheme}
              onChange={setDarkTheme}
              ariaRoleDescription={'theme picker'}
            ></ThemePicker>
            <div ref={ref}>
              <AccountAvatar
                menuOpen={openMenu}
                name={name}
                email={email}
                onClick={() => setOpenMenu(!openMenu)}
              />
              {openMenu && (
                <div
                  css={{
                    position: 'absolute',
                    minWidth: '240px',
                    width: 'max-content',
                    maxWidth: '50vw',
                    bottom: 20,
                    left: '60px',
                    zIndex: 2,
                  }}
                >
                  <AccountMenu
                    onOpenSettings={onOpenSettings}
                    name={name}
                    email={email}
                    onLogout={onLogout}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const workspaceSwitcherStyles = css({
  gridColumn: 'workspaceselector',

  display: 'grid',
  [smallScreenQuery]: {
    display: 'inline-flex',
    gridColumn: 'initial',
    width: '100%',
  },
});

const workspaceSwitcherFlexyStyles = css({
  display: 'flex',
  flexDirection: 'column',
  flexWrap: 'nowrap',
  justifyContent: 'space-between',
  alignItems: 'center',
});

const themeSwitcherAndConfigStyles = css({
  marginBottom: '22px',
  [smallScreenQuery]: {
    display: 'none',
    marginBottom: '0px',
  },
});

import { ClientEventsContext } from '@decipad/client-events';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useActiveElement } from '@decipad/react-utils';
import { docs, workspaces } from '@decipad/routing';
import { css } from '@emotion/react';
import { noop } from 'lodash';
import { FC, useContext, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Divider,
  Dot,
  ExternalHrefIcon,
  IconButton,
  MenuItem,
  NavigationItem,
  Tooltip,
} from '../../atoms';
import { Archive, Chat, Docs, Home, People, Plus, Sparkles } from '../../icons';
import { NavigationList } from '../../molecules';
import { WorkspaceItemProps } from '../../molecules/WorkspaceItem/WorkspaceItem';
import {
  cssVar,
  hexToOpaqueColor,
  OpaqueColor,
  opaqueColorToHex,
  p14Medium,
} from '../../primitives';
import { CreateOrEditSectionModal } from '../../templates';
import {
  AvailableSwatchColor,
  colorSwatches,
  DNDItemTypes,
  hexBaseSwatches,
  swatchNames,
} from '../../utils';

const workspaceNavContainerStyles = (flagEnabled: boolean) =>
  css({
    display: 'grid',
    gridTemplateRows: `auto ${
      flagEnabled ? 'auto auto' : ''
    } auto 1fr auto auto auto`,
    gap: '2px',
  });

const workspaceSimplifiedContainerStyles = css({
  display: 'flex',
  flexDirection: 'column',
});

const itemTextStyles = css({ padding: '8px 0' });
const hrStyles = css({
  padding: '12px 0',
  textOverflow: 'ellipsis',
  transform: 'translateX(-15px)',
  width: 'calc(100% + 30px)',
  hr: {
    boxShadow: `0 0 0 0.5px ${cssVar('borderColor')}`,
  },
});

export interface Section {
  id: string;
  color: string;
  name: string;
}

interface SectionRecord {
  name: string;
  color: string;
  workspaceId: string;
}

interface WorkspaceNavigationProps {
  readonly allWorkspaces?: readonly WorkspaceItemProps[];
  readonly onDeleteSection: (sectionId: string) => void;
  readonly onCreateSection: (record: SectionRecord) => Promise<any>;
  readonly onUpdateSection: (
    record: SectionRecord & { sectionId: string }
  ) => Promise<any>;
  readonly activeWorkspace: {
    id: string;
    sections: Section[];
  };
  readonly showFeedback?: () => void;
  readonly onCreateWorkspace?: () => void;
}

const NavSpacer = () => <div css={{ flex: 1 }} />;
const NavDivider = () => (
  <div role="presentation" css={hrStyles}>
    <Divider />
  </div>
);

export const WorkspaceNavigation = ({
  activeWorkspace,
  onDeleteSection,
  onCreateSection,
  onUpdateSection,
  onCreateWorkspace = noop,
  showFeedback,
  allWorkspaces,
}: WorkspaceNavigationProps): ReturnType<FC> => {
  const personalWorkspace = allWorkspaces?.slice(-1)[0];
  const showWorkspaces = isFlagEnabled('NO_WORKSPACE_SWITCHER');

  const activeWorkspaceRoute = workspaces({}).workspace({
    workspaceId:
      showWorkspaces && personalWorkspace
        ? personalWorkspace.id
        : activeWorkspace.id,
  });

  const { sections } = activeWorkspace;

  const navigate = useNavigate();
  const { '*': maybeWorkspaceFolder } = useParams();
  const isArchivePage = maybeWorkspaceFolder === 'archived';
  const isSharedPage = maybeWorkspaceFolder === 'shared';

  const isHomePage = !isArchivePage && !isSharedPage;

  const sectionsEnabled =
    !isArchivePage && !showWorkspaces && isFlagEnabled('COLOR_SIDEBAR');

  const [sectionStore, setSectionStore] = useState({
    name: 'My Section',
    color: 'Malibu' as AvailableSwatchColor,
    id: '',
  } as Section);

  const [openMenu, setOpenMenu] = useState(false);
  const [openRenameMenu, setOpenRenameMenu] = useState(false);
  const ref = useActiveElement(() => {
    setOpenMenu(false);
  });

  const location = useLocation();
  const clientEvent = useContext(ClientEventsContext);

  const isSharedSectionEnabled = isFlagEnabled('SHARE_PAD_WITH_EMAIL');

  return (
    <nav
      css={
        showWorkspaces
          ? workspaceSimplifiedContainerStyles
          : workspaceNavContainerStyles(sectionsEnabled)
      }
    >
      <NavigationList key={'workspace-nav-0'}>
        <NavigationItem
          key={'folder-0'}
          href={activeWorkspaceRoute.$}
          isActive={isHomePage}
          icon={<Home />}
        >
          <span css={itemTextStyles}>My Notebooks</span>
        </NavigationItem>
      </NavigationList>
      {sectionsEnabled
        ? [
            <NavigationList
              wrapperStyles={
                // see why below
                css([
                  { paddingTop: 6 },
                  sections.length > 5 && {
                    overflow: 'hidden',
                    overflowY: 'auto',
                    height: '185px', // about five items
                  },
                ])
              }
              key={'sections-list'}
            >
              {sections.map((section) => {
                const selected =
                  location.pathname ===
                  activeWorkspaceRoute.section({
                    sectionId: section.id,
                  }).$;
                return (
                  <NavigationItem
                    key={`section-${section.id}`}
                    dndInfo={{ target: DNDItemTypes.ICON, id: section.id }}
                    href={
                      selected
                        ? activeWorkspaceRoute.$
                        : activeWorkspaceRoute.section({
                            sectionId: section.id,
                          }).$
                    }
                    iconStyles={css({ width: 12, height: 12 })}
                    wrapperStyles={css({
                      'div[aria-label="lefty"]': { paddingLeft: 16 },
                    })}
                    isActive={selected}
                    icon={
                      selected ? (
                        <Dot
                          color={
                            hexToOpaqueColor(section.color) ||
                            colorSwatches.Catskill.base
                          }
                          size={12}
                          variant
                          square
                          drunkMode
                        />
                      ) : (
                        <Dot
                          color={
                            hexToOpaqueColor(section.color) ||
                            colorSwatches.Catskill.base
                          }
                          size={12}
                          variant
                          square
                        />
                      )
                    }
                    backgroundColor={
                      hexToOpaqueColor(section.color) ||
                      colorSwatches.Catskill.base
                    }
                    menuItems={[
                      <MenuItem
                        key={`menu-item-rename-${section.id}`}
                        onSelect={() => {
                          const updateStore = {
                            name: section.name,
                            id: section.id,
                            color: 'Malibu' as AvailableSwatchColor,
                          };
                          const colorName = hexBaseSwatches[section.color];
                          if (swatchNames.includes(colorName))
                            updateStore.color = colorName;
                          setSectionStore(updateStore);
                          setOpenRenameMenu(!openRenameMenu);
                        }}
                      >
                        <div css={{ minWidth: '132px' }}>Edit</div>
                      </MenuItem>,
                      <MenuItem
                        key={`menu-item-delete-${section.id}`}
                        onSelect={() => onDeleteSection(section.id)}
                      >
                        <div css={{ minWidth: '132px' }}>Delete</div>
                      </MenuItem>,
                    ]}
                  >
                    <span css={itemTextStyles}>{section.name}</span>
                  </NavigationItem>
                );
              })}
            </NavigationList>,
            <div role="presentation" key="sections-part-0">
              <Tooltip
                side="right"
                variant="small"
                trigger={
                  <span ref={ref}>
                    <NavigationList key={'sections-new'}>
                      <NavigationItem
                        key={'section-new'}
                        wrapperStyles={css({
                          'div[aria-label="lefty"]': { paddingLeft: 16 },
                          'button div': {
                            color: cssVar('weakerTextColor'),
                          },
                          'button div span svg path': {
                            stroke: cssVar('weakerTextColor'),
                          },
                        })}
                        iconStyles={css({ width: 12, height: 12 })}
                        onClick={() => setOpenMenu(!openMenu)}
                        icon={<Plus />}
                      >
                        <span css={itemTextStyles}>New Section</span>
                      </NavigationItem>
                    </NavigationList>

                    {openMenu && (
                      <CreateOrEditSectionModal
                        onClose={() => setOpenMenu(!openMenu)}
                        onSubmit={(sectionName: string, color: OpaqueColor) => {
                          onCreateSection({
                            workspaceId: activeWorkspace.id,
                            name: sectionName,
                            color: opaqueColorToHex(color),
                          })
                            .then((res) => {
                              if (res.data) {
                                if (res.data.addSectionToWorkspace?.id) {
                                  navigate(
                                    activeWorkspaceRoute.section({
                                      sectionId:
                                        res.data.addSectionToWorkspace.id,
                                    }).$
                                  );
                                }
                              } else {
                                console.error('Failed to create section.', res);
                              }
                            })
                            .catch((err) => {
                              console.error(
                                'Failed to create section. Error:',
                                err
                              );
                            });
                        }}
                      />
                    )}
                  </span>
                }
              >
                Create a new section
              </Tooltip>
            </div>,
          ]
        : null}

      {isSharedSectionEnabled && (
        <NavigationList key={'workspace-nav-S'}>
          <NavigationItem
            key={'folder-0'}
            href={activeWorkspaceRoute.shared({}).$}
            isActive={isSharedPage}
            icon={<People />}
          >
            <span css={itemTextStyles}>Shared with me</span>
          </NavigationItem>
        </NavigationList>
      )}

      <NavigationList key={'workspace-nav-01'}>
        <NavigationItem
          key={'archive-3'}
          icon={<Archive />}
          href={activeWorkspaceRoute.archived({}).$}
          isActive={isArchivePage}
        >
          <span css={itemTextStyles}>Archived</span>
        </NavigationItem>
      </NavigationList>

      {showWorkspaces && (
        <>
          <NavDivider />

          <div
            css={{
              ...p14Medium,
              color: cssVar('weakerTextColor'),
              padding: '6px',

              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <h5>Workspaces</h5>
            <Tooltip
              side="right"
              variant="small"
              trigger={
                <span>
                  <IconButton roundedSquare onClick={onCreateWorkspace}>
                    +
                  </IconButton>
                </span>
              }
            >
              Create a new workspace
            </Tooltip>
          </div>

          <NavigationList key={'workspace-nav-0'}>
            {allWorkspaces
              ?.filter((w) => w.id !== personalWorkspace?.id)
              .map((workspace) => (
                <NavigationItem
                  key={`workspace-item-${workspace.id}`}
                  href={
                    workspaces({}).workspace({
                      workspaceId: workspace.id,
                    }).$
                  }
                  isActive={activeWorkspace.id === workspace.id}
                  icon={<Home />}
                >
                  <span css={itemTextStyles}>{workspace.name}</span>
                </NavigationItem>
              ))}
          </NavigationList>
        </>
      )}

      <NavSpacer />

      <div key="div-empty-grid-spaces" role="presentation" />
      <NavigationList key={'navigation-footer-0'}>
        <NavigationItem
          href={docs({}).page({ name: 'gallery' }).$}
          key={'navfoot-docs-0'}
          icon={<Sparkles />}
        >
          <span css={itemTextStyles}>
            Templates <ExternalHrefIcon />
          </span>
        </NavigationItem>
      </NavigationList>

      <NavDivider />

      <NavigationList key={'settings-0'}>
        <NavigationItem
          href={docs({}).$}
          key={'navfoot-docs-0'}
          icon={<Docs />}
        >
          <span css={itemTextStyles}>
            Docs & Examples <ExternalHrefIcon />
          </span>
        </NavigationItem>
        <NavigationItem
          key={'navfoot-feedback-1'}
          icon={<Chat />}
          onClick={() => {
            clientEvent({
              type: 'action',
              action: 'send feedback',
            });
            showFeedback?.();
          }}
        >
          <span css={itemTextStyles}>Feedback</span>
        </NavigationItem>
      </NavigationList>
      {openRenameMenu && (
        <div key="div-section-modal" role="presentation">
          <CreateOrEditSectionModal
            onClose={() => setOpenRenameMenu(!openRenameMenu)}
            op="edit"
            placeholderName={sectionStore.name}
            placeholderColor={sectionStore.color}
            onSubmit={(sectionName: string, color: OpaqueColor) => {
              onUpdateSection({
                workspaceId: activeWorkspace.id,
                name: sectionName,
                sectionId: sectionStore.id,
                color: opaqueColorToHex(color),
              })
                .then((res) => {
                  if (res.data) {
                    navigate(
                      activeWorkspaceRoute.section({
                        sectionId: sectionStore.id,
                      }).$
                    );
                  } else {
                    console.error('Failed to rename section.', res);
                  }
                })
                .catch((err) => {
                  console.error('Failed to rename section. Error:', err);
                });
            }}
          />
        </div>
      )}
    </nav>
  );
};

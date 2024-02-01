/* eslint decipad/css-prop-named-variable: 0 */
import { ClientEventsContext } from '@decipad/client-events';
import { CreateSectionMutation } from '@decipad/graphql-client';
import { useActiveElement, useStripeLinks } from '@decipad/react-utils';
import { docs, workspaces } from '@decipad/routing';
import { css } from '@emotion/react';
import { FC, useContext, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Divider,
  Dot,
  ExternalHrefIcon,
  MenuItem,
  NavigationItem,
  NavigationList,
} from '../../../shared';
import {
  Archive,
  Chat,
  Docs,
  DollarCircle,
  Gear,
  Home,
  Key,
  Plus,
  Sparkles,
  Users,
  DeciBoxes,
} from '../../../icons';

import {
  OpaqueColor,
  cssVar,
  hexToOpaqueColor,
  opaqueColorToHex,
  smallScreenQuery,
} from '../../../primitives';
import { CreateOrEditSectionModal } from '../CreateOrEditSectionModal/CreateOrEditSectionModal';
import {
  AvailableSwatchColor,
  DNDItemTypes,
  colorSwatches,
  hexBaseSwatches,
  swatchNames,
} from '../../../utils';
import { WorkspaceAccount } from '../WorkspaceAccount/WorkspaceAccount';
import {
  Section,
  SectionRecord,
  WorkspaceMeta,
} from '../DashboardSidebar/DashboardSidebar';
import { SectionItem } from '../SectionItem/SectionItem';

const workspaceNavContainerStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
});

const itemTextStyles = css({
  padding: '8px 0',

  '& > svg': {
    marginRight: '8px',
    height: '18px',
    width: '18px',
  },
});
const hrStyles = css({
  padding: '12px 0',
  textOverflow: 'ellipsis',
  transform: 'translateX(-15px)',
  width: 'calc(100% + 30px)',
  hr: {
    boxShadow: `0 0 0 0.5px ${cssVar('borderSubdued')}`,
  },
});

interface WorkspaceNavigationProps {
  readonly activeWorkspace: WorkspaceMeta;
  readonly showAdminSettings: boolean;
  readonly onDeleteSection: (sectionId: string) => void;
  readonly onCreateSection: (
    record: SectionRecord
  ) => Promise<void | CreateSectionMutation | undefined>;
  readonly onUpdateSection: (
    record: SectionRecord & { sectionId: string }
  ) => Promise<any>;
  readonly onShowFeedback: () => void;
}

const NavSpacer = () => (
  <div
    css={{
      flex: 1,
      [smallScreenQuery]: {
        flex: 0,
        minHeight: '24px',
      },
    }}
  />
);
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
  showAdminSettings = false,
  onShowFeedback,
}: WorkspaceNavigationProps): ReturnType<FC> => {
  const activeWorkspaceRoute = workspaces({}).workspace({
    workspaceId: activeWorkspace.id,
  });

  const { sections } = activeWorkspace;

  const navigate = useNavigate();

  const { '*': maybeWorkspaceFolder } = useParams();

  const isArchivePage = maybeWorkspaceFolder === 'archived';
  const isSharedPage = maybeWorkspaceFolder === 'shared';

  const isHomePage = !isArchivePage && !isSharedPage;

  const sectionsEnabled = !isArchivePage;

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

  const { customerPortalLink, paymentLink } = useStripeLinks(activeWorkspace);

  return (
    <nav css={workspaceNavContainerStyles}>
      <NavigationList>
        {showAdminSettings && (
          <NavigationItem
            items={
              <>
                <NavigationItem
                  href={activeWorkspaceRoute.members({}).$}
                  isActive={isSharedPage}
                >
                  <span
                    data-testid="manage-workspace-members"
                    css={itemTextStyles}
                  >
                    <Users />
                    Manage members
                  </span>
                </NavigationItem>

                {!activeWorkspace.isPremium && paymentLink && (
                  <NavigationItem href={activeWorkspaceRoute.members({}).$}>
                    <span
                      css={itemTextStyles}
                      data-testid="workspace_upgrade_pro"
                    >
                      <DeciBoxes />
                      Upgrade to Pro
                    </span>
                  </NavigationItem>
                )}

                {activeWorkspace.isPremium && customerPortalLink && (
                  <NavigationItem href={customerPortalLink}>
                    <span css={itemTextStyles}>
                      <DollarCircle />
                      Billing settings
                    </span>
                  </NavigationItem>
                )}

                <NavigationItem
                  href={activeWorkspaceRoute.edit({}).$}
                  isActive={isSharedPage}
                >
                  <span css={itemTextStyles}>
                    <Gear />
                    Workspace settings
                  </span>
                </NavigationItem>

                <NavigationItem
                  href={activeWorkspaceRoute.connections({}).codeSecrets({}).$}
                  isActive={isSharedPage}
                >
                  <span css={itemTextStyles}>
                    <Key />
                    Data Connections
                  </span>
                </NavigationItem>
              </>
            }
          >
            <span css={itemTextStyles}>
              <Gear />
              Settings
            </span>
          </NavigationItem>
        )}

        <NavigationItem
          items={
            <>
              <NavigationItem
                href={activeWorkspaceRoute.$}
                isActive={isHomePage}
              >
                <span
                  css={[
                    itemTextStyles,
                    isHomePage && { color: cssVar('textTitle') },
                  ]}
                  data-testid="my-notebooks-button"
                >
                  <Home />
                  My Notebooks
                </span>
              </NavigationItem>

              {sectionsEnabled && (
                <>
                  {sections.map((section) => {
                    const selected =
                      location.pathname ===
                      activeWorkspaceRoute.section({
                        sectionId: section.id,
                      }).$;
                    return (
                      <NavigationItem
                        key={`section-${section.id}`}
                        href={
                          selected
                            ? activeWorkspaceRoute.$
                            : activeWorkspaceRoute.section({
                                sectionId: section.id,
                              }).$
                        }
                        isActive={selected}
                      >
                        <SectionItem
                          key={`section-${section.id}`}
                          dndInfo={{
                            target: DNDItemTypes.ICON,
                            id: section.id,
                          }}
                          isActive={selected}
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
                                const colorName =
                                  hexBaseSwatches[section.color];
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
                          <span css={itemTextStyles}>
                            {selected ? (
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
                            )}
                            {section.name}
                          </span>
                        </SectionItem>
                      </NavigationItem>
                    );
                  })}
                  <NavigationItem onClick={() => setOpenMenu(!openMenu)}>
                    <div role="presentation" key="sections-part-0">
                      <span ref={ref}>
                        <Plus />
                        <span
                          css={itemTextStyles}
                          data-testid="new-section-button"
                        >
                          New Section
                        </span>
                      </span>
                    </div>
                  </NavigationItem>
                </>
              )}
            </>
          }
        >
          <span css={itemTextStyles}>
            <DeciBoxes />
            Notebooks
          </span>
        </NavigationItem>

        <NavigationItem
          href={activeWorkspaceRoute.shared({}).$}
          isActive={isSharedPage}
        >
          <span
            css={[
              itemTextStyles,
              isSharedPage && { color: cssVar('textTitle') },
            ]}
          >
            <Users />
            Shared with me
          </span>
        </NavigationItem>
        <NavigationItem
          href={activeWorkspaceRoute.archived({}).$}
          isActive={isArchivePage}
        >
          <span
            css={[
              itemTextStyles,
              isArchivePage && { color: cssVar('textTitle') },
            ]}
          >
            <Archive />
            Archived
          </span>
        </NavigationItem>

        <NavigationItem href={'http://www.decipad.com/templates'}>
          <span css={itemTextStyles}>
            <Sparkles />
            Templates <ExternalHrefIcon />
          </span>
        </NavigationItem>

        <NavigationItem href={docs({}).$}>
          <span css={itemTextStyles}>
            <Docs />
            Docs & Examples <ExternalHrefIcon />
          </span>
        </NavigationItem>
        <NavigationItem
          key={'navfoot-feedback-1'}
          onClick={() => {
            clientEvent({
              type: 'action',
              action: 'send feedback',
            });
            onShowFeedback?.();
          }}
        >
          <Chat />
          <span css={itemTextStyles}>Feedback</span>
        </NavigationItem>
      </NavigationList>

      <NavDivider />
      <WorkspaceAccount />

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
                if (res) {
                  if (res.addSectionToWorkspace?.id) {
                    navigate(
                      activeWorkspaceRoute.section({
                        sectionId: res.addSectionToWorkspace.id,
                      }).$
                    );
                  }
                } else {
                  console.error('Failed to create section.', res);
                }
              })
              .catch((err) => {
                console.error('Failed to create section. Error:', err);
              });
          }}
        />
      )}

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

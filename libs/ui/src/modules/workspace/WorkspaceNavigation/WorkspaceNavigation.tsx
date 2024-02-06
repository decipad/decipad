/* eslint decipad/css-prop-named-variable: 0 */
import { ClientEventsContext } from '@decipad/client-events';
import { CreateSectionMutation } from '@decipad/graphql-client';
import { useStripeLinks } from '@decipad/react-utils';
import { docs, workspaces } from '@decipad/routing';
import { FC, useContext, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Dot, ExternalHrefIcon, MenuItem } from '../../../shared';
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
  hexToOpaqueColor,
  opaqueColorToHex,
} from '../../../primitives';
import { CreateOrEditSectionModal } from '../CreateOrEditSectionModal/CreateOrEditSectionModal';
import {
  AvailableSwatchColor,
  DNDItemTypes,
  colorSwatches,
  hexBaseSwatches,
  swatchNames,
} from '../../../utils';
import {
  Section,
  SectionRecord,
  WorkspaceMeta,
} from '../DashboardSidebar/DashboardSidebar';
import { SectionItem } from '../SectionItem/SectionItem';
import * as Styled from './styles';
import { NavigationList } from '../NavigationList/NavigationList';
import { NavigationItem } from '../NavigationItem/NavigationItem';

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

  const location = useLocation();
  const clientEvent = useContext(ClientEventsContext);

  const { customerPortalLink, paymentLink } = useStripeLinks(activeWorkspace);

  return (
    <nav>
      <NavigationList>
        {showAdminSettings && (
          <NavigationItem
            items={
              <>
                <NavigationItem
                  href={activeWorkspaceRoute.members({}).$}
                  isActive={isSharedPage}
                >
                  <Styled.ItemWrapper data-testid="manage-workspace-members">
                    <Styled.IconWrapper>
                      <Users />
                    </Styled.IconWrapper>
                    <Styled.TextWrapper>Manage members</Styled.TextWrapper>
                  </Styled.ItemWrapper>
                </NavigationItem>

                {!activeWorkspace.isPremium && paymentLink && (
                  <NavigationItem href={activeWorkspaceRoute.members({}).$}>
                    <Styled.ItemWrapper data-testid="workspace_upgrade_pro">
                      <Styled.IconWrapper>
                        <DeciBoxes />
                      </Styled.IconWrapper>
                      <Styled.TextWrapper>Upgrade to Pro</Styled.TextWrapper>
                    </Styled.ItemWrapper>
                  </NavigationItem>
                )}

                {activeWorkspace.isPremium && customerPortalLink && (
                  <NavigationItem href={customerPortalLink}>
                    <Styled.ItemWrapper data-testid="workspace_upgrade_pro">
                      <Styled.IconWrapper>
                        <DollarCircle />
                      </Styled.IconWrapper>
                      <Styled.TextWrapper>Billing settings</Styled.TextWrapper>
                    </Styled.ItemWrapper>
                  </NavigationItem>
                )}

                <NavigationItem
                  href={activeWorkspaceRoute.edit({}).$}
                  isActive={isSharedPage}
                >
                  <Styled.ItemWrapper>
                    <Styled.IconWrapper>
                      <Gear />
                    </Styled.IconWrapper>
                    Workspace settings
                  </Styled.ItemWrapper>
                </NavigationItem>

                <NavigationItem
                  href={activeWorkspaceRoute.connections({}).codeSecrets({}).$}
                  isActive={isSharedPage}
                >
                  <Styled.ItemWrapper>
                    <Styled.IconWrapper>
                      <Key />
                    </Styled.IconWrapper>
                    <Styled.TextWrapper>Data Connections</Styled.TextWrapper>
                  </Styled.ItemWrapper>
                </NavigationItem>
              </>
            }
          >
            <Styled.ItemWrapper>
              <Styled.IconWrapper>
                <Gear />
              </Styled.IconWrapper>
              <Styled.TextWrapper>Settings and members</Styled.TextWrapper>
            </Styled.ItemWrapper>
          </NavigationItem>
        )}

        <NavigationItem
          items={
            <>
              <NavigationItem
                href={activeWorkspaceRoute.$}
                isActive={isHomePage}
              >
                <Styled.ItemWrapper data-testid="my-notebooks-button">
                  <Styled.IconWrapper>
                    <Home />
                    My Notebooks
                  </Styled.IconWrapper>
                </Styled.ItemWrapper>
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
                          <span>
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
                    <Styled.ItemWrapper data-testid="new-section-button">
                      <Styled.IconWrapper>
                        <Plus />
                      </Styled.IconWrapper>
                      New Section
                    </Styled.ItemWrapper>
                  </NavigationItem>
                </>
              )}
            </>
          }
        >
          <Styled.ItemWrapper>
            <Styled.IconWrapper>
              <DeciBoxes />
            </Styled.IconWrapper>
            Notebooks
          </Styled.ItemWrapper>
        </NavigationItem>

        <NavigationItem
          href={activeWorkspaceRoute.shared({}).$}
          isActive={isSharedPage}
        >
          <Styled.ItemWrapper>
            <Styled.IconWrapper>
              <Users />
            </Styled.IconWrapper>
            Shared with me
          </Styled.ItemWrapper>
        </NavigationItem>
        <NavigationItem
          href={activeWorkspaceRoute.archived({}).$}
          isActive={isArchivePage}
        >
          <Styled.ItemWrapper>
            <Styled.IconWrapper>
              <Archive />
            </Styled.IconWrapper>
            Archived
          </Styled.ItemWrapper>
        </NavigationItem>

        <NavigationItem href={'http://www.decipad.com/templates'}>
          <Styled.ItemWrapper>
            <Styled.IconWrapper>
              <Sparkles />
            </Styled.IconWrapper>
            Templates <ExternalHrefIcon />
          </Styled.ItemWrapper>
        </NavigationItem>

        <NavigationItem href={docs({}).$}>
          <Styled.ItemWrapper>
            <Styled.IconWrapper>
              <Docs />
            </Styled.IconWrapper>
            Docs & Examples <ExternalHrefIcon />
          </Styled.ItemWrapper>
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
          <Styled.ItemWrapper>
            <Styled.IconWrapper>
              <Chat />
            </Styled.IconWrapper>
            Feedback
          </Styled.ItemWrapper>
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

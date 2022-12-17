import { isFlagEnabled } from '@decipad/feature-flags';
import { useActiveElement } from '@decipad/react-utils';
import { docs, useQueryParam, workspaces } from '@decipad/routing';

import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Divider,
  Dot,
  IconButton,
  MenuItem,
  NavigationItem,
  Tooltip,
} from '../../atoms';
import {
  Archive,
  Chat,
  Close,
  Docs,
  Folder,
  FolderCross,
  Globe,
  Plus,
  Settings,
} from '../../icons';
import { NavigationList } from '../../molecules';
import {
  cssVar,
  hexToOpaqueColor,
  OpaqueColor,
  opaqueColorToHex,
  p13Medium,
} from '../../primitives';
import { CreateOrEditSectionModal } from '../../templates';
import {
  AvailableSwatchColor,
  colorSwatches,
  DNDItemTypes,
  hexBaseSwatches,
  initialQS,
  keyQS,
  NotebookQS,
  swatchNames,
} from '../../utils';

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
  readonly onDeleteSection: (sectionId: string) => void;
  readonly onCreateSection: (record: SectionRecord) => Promise<any>;
  readonly onUpdateSection: (
    record: SectionRecord & { sectionId: string }
  ) => Promise<any>;
  readonly activeWorkspace: {
    id: string;
    sections: Section[];
  };
}
export const WorkspaceNavigation = ({
  activeWorkspace,
  onDeleteSection,
  onCreateSection,
  onUpdateSection,
}: WorkspaceNavigationProps): ReturnType<FC> => {
  const activeWorkspaceRoute = workspaces({}).workspace({
    workspaceId: activeWorkspace.id,
  });
  const { sections } = activeWorkspace;

  const navigate = useNavigate();
  const [notebookQS, setNotebookQS] = useQueryParam<NotebookQS>(
    keyQS,
    initialQS
  );
  const sectionsEnabled = isFlagEnabled('COLOR_SIDEBAR');
  const filtersEnabled = isFlagEnabled('DASHBOARD_FILTERS') && false;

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

  return (
    <nav css={workspaceNavContainerStyles(sectionsEnabled)}>
      <NavigationList key={'workspace-nav-0'}>
        <NavigationItem
          key={'folder-0'}
          onClick={() => {
            setNotebookQS(
              { ...initialQS, ...notebookQS, archived: false },
              { replace: true }
            );
          }}
          isActive={!notebookQS.archived}
          icon={<Folder />}
        >
          <span css={itemTextStyles}>My Notebooks</span>
        </NavigationItem>
        <NavigationItem
          key={'archive-3'}
          icon={<Archive />}
          onClick={() =>
            setNotebookQS(
              { ...initialQS, ...notebookQS, ...{ archived: true } }, // fixme, this should be smarted cause setNotebookQS knows these
              { replace: true }
            )
          }
          isActive={notebookQS.archived}
        >
          <span css={itemTextStyles}>Archived</span>
        </NavigationItem>

        {filtersEnabled
          ? [
              <NavigationItem
                key={'folder-cross-1'}
                icon={<FolderCross />}
                onClick={() =>
                  setNotebookQS(
                    {
                      ...initialQS,
                      ...notebookQS,
                      ...{
                        published: notebookQS.visibility.includes('private')
                          ? [] // empty means both private and public
                          : ['private'],
                      },
                    },
                    { replace: true }
                  )
                }
                isActive={notebookQS.visibility.includes('private')}
              >
                <span css={itemTextStyles}>Private</span>
              </NavigationItem>,
              <NavigationItem
                key={'globe-2'}
                icon={<Globe />}
                onClick={() =>
                  setNotebookQS(
                    {
                      ...initialQS,
                      ...notebookQS,
                      ...{
                        published: notebookQS.visibility.includes('public')
                          ? []
                          : ['public'],
                      },
                    },
                    { replace: true }
                  )
                }
                isActive={notebookQS.visibility.includes('public')}
              >
                <span css={itemTextStyles}>Published</span>
              </NavigationItem>,
            ]
          : null}
      </NavigationList>
      <div key="div-0" role="presentation" css={hrStyles}>
        <Divider />
      </div>

      {sectionsEnabled
        ? [
            <div
              role="presentation"
              key="sections-part-0"
              css={css(p13Medium, {
                padding: '12px 0',
                color: cssVar('weakerTextColor'),
                display: 'inline-flex',
                flexDirection: 'row',
                flexWrap: 'nowrap',
                margin: '0 8px',

                alignItems: 'flex-start',
                justifyContent: 'space-between',
              })}
            >
              <span>Sections</span>
              <Tooltip
                side="right"
                variant="small"
                trigger={
                  <span
                    ref={ref}
                    css={{
                      display: 'inline-flex',
                      flexDirection: 'row',
                      minWidth: '16px',
                      minHeight: '16px',
                      maxWidth: '32px',
                      maxHeight: '32px',
                      flexWrap: 'nowrap',
                      alignContent: 'center',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                    }}
                  >
                    <IconButton
                      roundedSquare
                      onClick={() => setOpenMenu(!openMenu)}
                    >
                      <Plus />
                    </IconButton>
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
            <NavigationList
              wrapperStyles={
                // see why below
                sections.length > 5
                  ? css({
                      overflow: 'hidden',
                      overflowY: 'auto',
                      height: '185px', // about five items
                    })
                  : css({})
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
                    iconDimensions={12}
                    icon={
                      selected ? (
                        <Close />
                      ) : (
                        <Dot
                          color={
                            hexToOpaqueColor(section.color) ||
                            colorSwatches.Catskill.base
                          }
                          size={12}
                          variant={true}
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
                        <div css={{ minWidth: '132px' }}>Rename</div>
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
          ]
        : null}
      <div key="div-empty-grid-spaces" role="presentation" />
      <NavigationList key={'navigation-footer-0'}>
        <NavigationItem
          href={docs({}).$}
          key={'navfoot-docs-0'}
          icon={<Docs />}
        >
          <span css={itemTextStyles}>Documentation</span>
        </NavigationItem>
        <NavigationItem
          href="https://feedback.decipad.com"
          key={'navfoot-feedback-1'}
          icon={<Chat />}
        >
          <span css={itemTextStyles}>Feedback</span>
        </NavigationItem>
      </NavigationList>
      <div key="div-1" role="presentation" css={hrStyles}>
        <Divider />
      </div>
      <NavigationList key={'settings-0'}>
        <NavigationItem
          key={'navfoot-settings-2'}
          href={activeWorkspaceRoute.edit({}).$}
          icon={<Settings />}
        >
          <span css={itemTextStyles}>Workspace settings</span>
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

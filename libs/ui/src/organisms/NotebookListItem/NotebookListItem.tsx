import { isFlagEnabled } from '@decipad/feature-flags';
import { useThemeFromStore } from '@decipad/react-contexts';
import { notebooks } from '@decipad/routing';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import format from 'date-fns/format';
import { FC, useEffect, useState } from 'react';
import { useDrag, useDragLayer, XYCoord } from 'react-dnd';
import { getEmptyImage } from 'react-dnd-html5-backend';
import { ColorStatusCircle, MenuItem, TriggerMenuItem } from '../../atoms';
import {
  AvailableColorStatus,
  ColorStatusNames,
  TColorStatus,
} from '../../atoms/ColorStatus/ColorStatus';
import * as icons from '../../icons';
import { MenuList, NotebookIcon } from '../../molecules';
import {
  cssVar,
  p12Medium,
  p14Medium,
  setCssVar,
  shortAnimationDuration,
  smallestDesktop,
} from '../../primitives';
import { notebookList } from '../../styles';
import { mainIconButtonStyles } from '../../styles/buttons';
import {
  Anchor,
  AvailableSwatchColor,
  DNDItemTypes,
  swatchesThemed,
  UserIconKey,
} from '../../utils';
import { Section } from '../WorkspaceNavigation/WorkspaceNavigation';

type PageInfo = {
  type: 'archived' | 'section' | 'workspace';
  sections: Section[];
};

function CustomDragLayer() {
  const {
    itemType,
    isDragging,
    item,
    initialOffset,
    mousePosition,
    currentOffset,
  } = useDragLayer((monitor) => ({
    item: monitor.getItem(),
    itemType: monitor.getItemType(),
    initialOffset: monitor.getInitialSourceClientOffset(),
    currentOffset: monitor.getInitialClientOffset(),
    mousePosition: monitor.getDifferenceFromInitialOffset(),
    isDragging: monitor.isDragging(),
  }));
  const [darkTheme] = useThemeFromStore();
  const baseSwatches = swatchesThemed(darkTheme);

  const renderItem = () => {
    const color = baseSwatches[item.color as AvailableSwatchColor];
    const Icon = icons[item.icon as UserIconKey];

    switch (itemType) {
      case DNDItemTypes.ICON:
        return (
          <div
            style={{
              backgroundColor: color.hex,
              opacity: 1,
              color: cssVar('currentTextColor'),
              padding: 6,
              borderRadius: 6,
              display: 'inline-flex',
              gap: 4,
              zIndex: 1000,
            }}
          >
            <span
              css={{
                height: 16,
                width: 16,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon />
            </span>
            <span css={{ alignItems: 'center', justifyContent: 'center' }}>
              {item.title}
            </span>
          </div>
        );
      default:
        return null;
    }
  };

  if (!isDragging) {
    return null;
  }

  return (
    <div
      css={getDragLayerStyles(
        initialOffset,
        currentOffset,
        mousePosition,
        isDragging
      )}
    >
      {renderItem()}
    </div>
  );
}

type NotebookListItemProps = {
  readonly id: string;
  readonly name: string;
  readonly creationDate?: Date;
  readonly page?: PageInfo;
  readonly isPublic?: boolean;
  readonly section?: Section;
  readonly actionsOpen?: boolean;
  readonly onExport?: () => void;
  readonly toggleActionsOpen?: () => void;
  readonly onDuplicate?: () => void;
  readonly onDelete?: () => void;
  readonly onMoveToSection?: (padId: string, sectionId: string) => void;
  readonly onChangeStatus?: (status: TColorStatus) => void;
  readonly onMoveToWorkspace?: (workspaceId: string) => void;
  readonly onUnarchive?: () => void;
  readonly icon: UserIconKey;
  readonly iconColor: AvailableSwatchColor;
  readonly status: TColorStatus;
  readonly otherWorkspaces?: { id: string; name: string }[];
};

interface DropResult {
  id: string;
  title: string;
  icon: UserIconKey;
  color: AvailableSwatchColor;
}

export const NotebookListItem = ({
  id,
  name,
  status,
  creationDate,
  isPublic,
  section,
  actionsOpen = false,
  toggleActionsOpen = noop,
  onDuplicate = noop,
  onMoveToWorkspace = noop,
  onMoveToSection = noop,
  onDelete = noop,
  onExport = noop,
  onUnarchive = noop,
  onChangeStatus = noop,
  icon = 'Rocket',
  iconColor = 'Sulu',
  page,
  otherWorkspaces,
}: NotebookListItemProps): ReturnType<FC> => {
  const href = notebooks({}).notebook({ notebook: { id, name } }).$;
  const [feStatus, setFeStatus] = useState<TColorStatus>(status);
  const [statusOpen, setStatusOpen] = useState(false);
  const [{ isDragging }, drag, preview] = useDrag(() => ({
    type: DNDItemTypes.ICON,
    item: { id, title: name, icon, color: iconColor },
    end: (item, monitor) => {
      const dropResult = monitor.getDropResult<DropResult>();
      if (item && dropResult) {
        onMoveToSection(item.id, dropResult.id);
      }
    },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
      handlerId: monitor.getHandlerId(),
    }),
  }));

  useEffect(() => {
    preview(getEmptyImage(), { captureDraggingState: true });
  }, [preview]);

  return (
    <>
      {isDragging ? <CustomDragLayer /> : null}
      <div
        ref={drag}
        className="dragitem"
        css={[wrapperStyles, isDragging && notebookIconGrabbingStyles]}
      >
        <Anchor href={href} css={anchorStyles}>
          <NotebookIcon color={iconColor} icon={icon} />

          <strong css={[nameStyles, name || noNameNameStyles]}>
            {name || 'My notebook title'}
          </strong>
          <div css={notebookListTagsStyles}>
            <span css={notebookListInlineTags}>
              {isFlagEnabled('DASHBOARD_STATUS') ? (
                <MenuList
                  root
                  dropdown
                  align="end"
                  side="bottom"
                  sideOffset={10}
                  open={statusOpen}
                  onChangeOpen={setStatusOpen}
                  trigger={
                    <span css={tagStyle}>
                      <span
                        css={[
                          tagInlineStyles,
                          { transform: 'translateY(1px)' },
                        ]}
                      >
                        <ColorStatusCircle name={feStatus} />
                      </span>
                      <span
                        css={[tagInlineStyles, tagInlineTextAdjustmentForFont]}
                      >
                        {ColorStatusNames[feStatus]}
                      </span>
                    </span>
                  }
                >
                  {AvailableColorStatus.map((label) => (
                    <MenuItem
                      key={label}
                      icon={<ColorStatusCircle name={label} />}
                      onSelect={() => {
                        onChangeStatus(label as TColorStatus);
                        setFeStatus(label);
                        setStatusOpen(!statusOpen);
                      }}
                      selected={feStatus === label}
                    >
                      <span>{ColorStatusNames[label]}</span>
                    </MenuItem>
                  ))}
                </MenuList>
              ) : null}

              {isPublic ? (
                <span css={tagStyle}>
                  <span css={tagInlineStyles}>
                    <icons.Globe />
                  </span>
                  <span css={[tagInlineStyles, tagInlineTextAdjustmentForFont]}>
                    Published
                  </span>
                </span>
              ) : null}

              {section?.name ? (
                <span css={tagStyle}>
                  <span css={tagInlineStyles}>
                    <icons.Folder />
                  </span>
                  <span css={[tagInlineStyles, tagInlineTextAdjustmentForFont]}>
                    {section.name}
                  </span>
                </span>
              ) : null}

              {page?.type === 'archived' ? (
                <span css={tagStyle}>
                  <span css={tagInlineStyles}>
                    <icons.Archive />
                  </span>
                  <span css={[tagInlineStyles, tagInlineTextAdjustmentForFont]}>
                    Archive
                  </span>
                </span>
              ) : null}
            </span>
          </div>
          <div css={[menuActionsStyles]}>
            <MenuList
              root
              dropdown
              align="end"
              side="bottom"
              sideOffset={10}
              open={actionsOpen}
              onChangeOpen={toggleActionsOpen}
              trigger={
                <div css={[mainIconButtonStyles, { borderRadius: '6px' }]}>
                  <span
                    css={{
                      display: 'flex',
                      flexDirection: 'column',
                      minWidth: '16px',
                      minHeight: '16px',
                      maxWidth: '32px',
                      maxHeight: '32px',
                      padding: '20%',
                    }}
                  >
                    <icons.Ellipsis />
                  </span>
                </div>
              }
            >
              <MenuItem
                icon={<icons.Copy />}
                onSelect={() => {
                  onDuplicate();
                  toggleActionsOpen();
                }}
              >
                <div css={{ minWidth: '132px' }}>Duplicate</div>
              </MenuItem>
              {otherWorkspaces?.length !== 0 ? (
                <MenuList
                  itemTrigger={
                    <TriggerMenuItem icon={<icons.Switch />}>
                      <div css={{ minWidth: '132px' }}>Move to workspace</div>
                    </TriggerMenuItem>
                  }
                >
                  {otherWorkspaces?.map((workspace) => (
                    <MenuItem
                      key={workspace.id}
                      icon={<icons.AddToWorkspace />}
                      onSelect={() => onMoveToWorkspace(workspace.id)}
                    >
                      {workspace.name}
                    </MenuItem>
                  ))}
                </MenuList>
              ) : null}
              <MenuItem
                icon={<icons.Download />}
                onSelect={() => {
                  onExport();
                  toggleActionsOpen();
                }}
              >
                Download
              </MenuItem>
              {page?.type === 'archived' ? (
                <MenuItem
                  icon={<icons.FolderOpen />}
                  onSelect={() => {
                    onUnarchive();
                    toggleActionsOpen();
                  }}
                >
                  Put back
                </MenuItem>
              ) : null}
              <MenuItem
                icon={
                  page?.type === 'archived' ? (
                    <icons.Trash />
                  ) : (
                    <icons.Archive />
                  )
                }
                onSelect={() => {
                  onDelete();
                  toggleActionsOpen();
                }}
              >
                {page?.type === 'archived' ? 'Delete' : 'Archive'}
              </MenuItem>

              {creationDate && (
                <li css={creationDateStyles}>
                  <span css={calendarIconStyles}>
                    <icons.Calendar />
                  </span>
                  <span> Created: {format(creationDate, 'd MMM Y')}</span>
                </li>
              )}
            </MenuList>
          </div>
        </Anchor>
      </div>
    </>
  );
};

const { gridStyles } = notebookList;

const wrapperStyles = css({
  position: 'relative',
});

const anchorStyles = css(gridStyles, {
  padding: `16px 0`,
  whiteSpace: 'nowrap',

  clipPath: 'inset(0 -12px 0 -12px round 12px)',
  transition: `background-color ${shortAnimationDuration} ease-out, box-shadow ${shortAnimationDuration} ease-out`,
  ':hover, :focus': {
    backgroundColor: cssVar('highlightColor'),
    boxShadow: `0px 0px 0px 12px ${cssVar('highlightColor')}`,
  },
});

const nameStyles = css({
  gridArea: 'title',
  gridColumnEnd: 'tags',
  alignSelf: 'center',

  overflowX: 'clip',
  '@supports not (overflow-x: clip)': {
    overflowX: 'hidden',
  },
  textOverflow: 'ellipsis',

  ...p14Medium,
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),
});

const noNameNameStyles = css({
  ...setCssVar('currentTextColor', cssVar('weakTextColor')),
});

const notebookListInlineTags = css({
  display: 'flex',
  gap: 8,
});

const notebookListTagsStyles = css({
  gridArea: 'tags',
  display: 'grid',
  paddingLeft: 36,
  [`@media (max-width: ${smallestDesktop.landscape.width}px)`]: {
    display: 'none',
  },
});

const menuActionsStyles = css({
  gridArea: 'actions',

  display: 'grid',
  gridTemplateRows: '28px',

  transition: `opacity ${shortAnimationDuration} ease-out`,

  ...setCssVar('currentTextColor', cssVar('strongTextColor')),

  position: 'relative',
  opacity: 1,
});

const calendarIconStyles = css({
  display: 'inline-block',
  width: '16px',
  height: '13px',
  opacity: 0.5,
});

const creationDateStyles = css(p12Medium, {
  paddingTop: '8px',
  lineHeight: '20px',
  backgroundColor: cssVar('highlightColor'),
  border: `1px solid ${cssVar('borderColor')}`,
  color: cssVar('weakTextColor'),
  margin: '-7px',
  borderRadius: '0 0 8px 8px',
  padding: '4px 8px',
  listStyle: 'none',
  marginTop: '4px',
});

const notebookIconGrabbingStyles = css({
  cursor: 'grabbing',
});

function getDragLayerStyles(
  initialOffset: XYCoord | null,
  currentOffset: XYCoord | null,
  mousePosition: XYCoord | null,
  isDragging: boolean
) {
  if (!initialOffset || !currentOffset || !mousePosition) {
    return {
      display: 'none',
    };
  }

  const { x, y } = mousePosition;
  const { x: iX, y: iY } = initialOffset;
  const { x: jX, y: jY } = currentOffset;
  const xDelta = Math.round(jX - iX + x);
  const yDelta = Math.round(jY - iY + y);
  const trailingBy = 5;
  const transform = `translate3d(${xDelta + trailingBy}px, ${
    yDelta + trailingBy
  }px, 0)`;
  return css({
    transform,
    position: 'fixed',
    opacity: isDragging ? 1 : 0,
    height: isDragging ? '' : 0,
    WebkitTransform: transform,
    zIndex: '10',
  });
}

const tagStyle = css(p12Medium, {
  border: `1px solid ${cssVar('strongerHighlightColor')}`,
  padding: '2px 6px',
  borderRadius: '4px',
  display: 'flex',
  gap: '4px',
  alignItems: 'center',
});

const tagInlineStyles = css({
  display: 'inline-flex',
  minHeight: '12px',
  minWidth: '12px',
});

const tagInlineTextAdjustmentForFont = css({
  transform: 'translateY(1px)',
});

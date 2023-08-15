import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { FC, ReactNode, useState } from 'react';
import format from 'date-fns/format';
import {
  Archive,
  Calendar,
  Copy,
  Download,
  FolderOpen,
  GitBranch,
  Trash,
} from '../../icons';
import { MenuItem } from '../../atoms';
import { cssVar, p12Medium, shortAnimationDuration } from '../../primitives';
import { MenuList } from '../../molecules';
import { mainIconButtonStyles } from '../../styles/buttons';

interface NotebookOptionsProps {
  readonly notebookId: string;
  readonly pageType: 'archived' | 'shared' | 'section' | 'workspace';
  readonly trigger: ReactNode;
  readonly onDuplicate: (notebookId: string) => void;
  readonly onExport: (notebookId: string) => void;
  readonly onExportBackups: (notebookId: string) => void;
  readonly onUnarchive: (notebookId: string) => void;
  readonly onDelete: (notebookId: string) => void;

  /* Optionals */
  readonly creationDate?: Date;
  // Show the 'draft', 'review', picker. Currently used
  // inside the notebook.
  readonly notebookStatus?: ReactNode;
  // Allow the duplicate option.
  readonly allowDuplicate?: boolean;
}

export const NotebookOptions: FC<NotebookOptionsProps> = ({
  onDuplicate,
  onExport,
  onExportBackups,
  onUnarchive,
  onDelete,
  trigger,
  pageType,
  notebookId: id,

  creationDate,
  notebookStatus,
  allowDuplicate = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div css={menuActionsStyles}>
      <MenuList
        root
        dropdown
        align="end"
        side="bottom"
        sideOffset={10}
        open={isOpen}
        onChangeOpen={setIsOpen}
        trigger={trigger}
      >
        {allowDuplicate && (
          <MenuItem
            icon={<Copy />}
            onSelect={() => {
              onDuplicate(id);
              setIsOpen(false);
            }}
          >
            <MinDiv>Duplicate</MinDiv>
          </MenuItem>
        )}
        {notebookStatus && notebookStatus}
        {/* Option to add back later.
          canMoveToWorkspace false ? (
            <MenuList
              itemTrigger={
                <TriggerMenuItem icon={<Switch />}>
                  <MinDiv>Move to workspace</MinDiv>
                </TriggerMenuItem>
              }
            >
              {
                otherWorkspaces? [].map((workspace) => (
                  <MenuItem
                    // key={workspace.id}
                    icon={<AddToWorkspace />}
                    // onSelect={() => onMoveToWorkspace(workspace.id)}
                  >
                    // {workspace.name}
                  </MenuItem>
                ))
              }
            </MenuList>
          ) : null
        */}
        <MenuItem
          icon={<Download />}
          onSelect={() => {
            onExport(id);
            setIsOpen(false);
          }}
        >
          Download
        </MenuItem>
        <MenuItem
          icon={<GitBranch />}
          onSelect={() => {
            onExportBackups(id);
            setIsOpen(false);
          }}
        >
          Version History
        </MenuItem>
        {pageType === 'archived' && (
          <MenuItem
            icon={<FolderOpen />}
            onSelect={() => {
              onUnarchive(id);
              setIsOpen(false);
            }}
          >
            Put back
          </MenuItem>
        )}
        <MenuItem
          icon={pageType === 'archived' ? <Trash /> : <Archive />}
          onSelect={() => {
            onDelete(id);
            setIsOpen(false);
          }}
        >
          {pageType === 'archived' ? 'Delete' : 'Archive'}
        </MenuItem>

        {creationDate && (
          <li css={creationDateStyles}>
            <span css={calendarIconStyles}>
              <Calendar />
            </span>
            <span> Created: {format(creationDate, 'd MMM Y')}</span>
          </li>
        )}
      </MenuList>
    </div>
  );
};

const menuActionsStyles = css({
  gridArea: 'actions',

  display: 'grid',
  gridTemplateRows: '28px',

  transition: `opacity ${shortAnimationDuration} ease-out`,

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
  backgroundColor: cssVar('backgroundDefault'),
  border: `1px solid ${cssVar('borderSubdued')}`,
  color: cssVar('textSubdued'),
  margin: '-7px',
  borderRadius: '0 0 8px 8px',
  padding: '4px 8px',
  listStyle: 'none',
  marginTop: '4px',
});

const mainIconWrapper = css(mainIconButtonStyles, {
  borderRadius: '6px',
  display: 'flex',
  flexDirection: 'column',
  padding: '20%',
  svg: {
    minWidth: '16px',
    minHeight: '16px',
    maxWidth: '32px',
    maxHeight: '32px',
  },
});

const MinDiv = styled.div({
  minWidth: '132px',
});

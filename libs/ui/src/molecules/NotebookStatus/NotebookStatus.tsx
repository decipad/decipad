import { FC, useState } from 'react';
import { FilterBubbles, MenuList } from '..';
import {
  AvailableColorStatus,
  ColorStatusNames,
  TColorStatus,
} from '../../utils';
import { css } from '@emotion/react';
import { Archive, Folder, Globe } from '../../icons';
import { ColorStatusCircle, MenuItem } from '../../atoms';
import { tabletScreenQuery } from '../../primitives';
import { Section } from '../../organisms/WorkspaceNavigation/WorkspaceNavigation';

interface NotebookStatusProps {
  readonly status: TColorStatus;
  readonly isPublic: boolean;
  readonly section?: Section;
  readonly pageType?: 'archived' | 'shared' | 'section' | 'workspace';

  readonly onChangeStatus: (status: TColorStatus) => void;
}

export const NotebookStatus: FC<NotebookStatusProps> = ({
  status,
  isPublic,
  section,
  pageType,
  onChangeStatus,
}) => {
  const [feStatus, setFeStatus] = useState<TColorStatus>(status);
  const [statusOpen, setStatusOpen] = useState(false);

  return (
    <div css={notebookListTagsStyles}>
      <span css={notebookListInlineTags}>
        <MenuList
          root
          dropdown
          align="end"
          side="bottom"
          sideOffset={10}
          open={statusOpen}
          onChangeOpen={setStatusOpen}
          trigger={
            <div>
              <FilterBubbles
                description={ColorStatusNames[feStatus]}
                iconStyles={css({ transform: 'translateY(1px)' })}
                icon={<ColorStatusCircle name={feStatus} />}
              />
            </div>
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

        {isPublic ? (
          <FilterBubbles description="Published" icon={<Globe />} />
        ) : null}

        {section?.name ? (
          <FilterBubbles description={section.name} icon={<Folder />} />
        ) : null}

        {pageType === 'archived' ? (
          <FilterBubbles description="Archive" icon={<Archive />} />
        ) : null}
      </span>
    </div>
  );
};

const notebookListInlineTags = css({
  display: 'flex',
  gap: 8,
});

const notebookListTagsStyles = css({
  gridArea: 'tags',
  display: 'grid',
  paddingLeft: 36,
  [tabletScreenQuery]: {
    display: 'none',
  },
});

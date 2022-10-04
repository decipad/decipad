import { workspaces } from '@decipad/routing';
import { css } from '@emotion/react';
import { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, NavigationItem } from '../../atoms';
import { Edit } from '../../icons';
import { cssVar, p12Regular, p14Medium, setCssVar } from '../../primitives';

const gridStyles = css({
  display: 'grid',
  gridTemplateColumns: '1fr min-content',
  gap: '12px',

  width: '100%',
});

const styles = css({
  padding: '8px 0',

  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  rowGap: '4px',
  maxWidth: '176px',
});

const iconStyles = css({
  alignSelf: 'center',
  height: '24px',
  width: '24px',

  ':hover': {
    backgroundColor: cssVar('strongerHighlightColor'),
    borderRadius: '6px',
  },
});

export interface WorkspaceItemProps {
  readonly id: string;
  readonly name: string;
  readonly numberOfMembers: number;
}

export const WorkspaceItem = ({
  id,
  name,
  numberOfMembers,
}: WorkspaceItemProps): ReturnType<FC> => {
  const navigate = useNavigate();
  const workspacePath = workspaces({}).workspace({ workspaceId: id });
  return (
    <NavigationItem
      href={workspacePath.$}
      icon={<Avatar name={name} roundedSquare />}
    >
      <div css={gridStyles}>
        <span css={styles}>
          <strong
            css={css(
              p14Medium,
              setCssVar('currentTextColor', cssVar('strongTextColor')),
              {
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }
            )}
          >
            {name}
          </strong>
          <span css={css(p12Regular)}>
            {numberOfMembers} member{numberOfMembers === 1 ? '' : 's'}
          </span>
        </span>
        <button
          css={iconStyles}
          onClick={() => {
            // Doing this programatically instead of using an <Anchor> component because <a> inside
            // of an <a> is semantically forbidden.
            navigate(workspacePath.edit({}).$);
          }}
        >
          <Edit />
        </button>
      </div>
    </NavigationItem>
  );
};

import { workspaces } from '@decipad/routing';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, NavigationItem } from '../../atoms';
import { Check } from '../../icons';
import { cssVar, p12Regular, p14Medium, setCssVar } from '../../primitives';

const maxWidth = '176px';
const pencilSize = '24px';
const avatarSize = '28px';
const padding = '8px';

const gridStyles = css({
  display: 'grid',
  gridTemplateColumns: '1fr auto',
  gap: '12px',

  width: '100%',
  maxWidth,
});

const styles = css({
  padding: `${padding} 0`,

  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',

  maxWidth: `calc(${maxWidth} - ${pencilSize} - (${padding} * 2))`,
});

const avatarStyles = css({
  height: avatarSize,
  width: avatarSize,
});

const checkmarkStyles = css({
  alignSelf: 'center',
  height: '14px',
  width: '14px',

  ':hover': {
    backgroundColor: cssVar('strongerHighlightColor'),
    borderRadius: '6px',
  },
});

export interface WorkspaceItemProps {
  readonly id: string;
  readonly name: string;
  readonly isActive?: boolean;
  readonly numberOfMembers: number;
  readonly onClickEdit?: (id: string) => void;
  readonly onClose?: () => void;
}

export const WorkspaceItem = ({
  id,
  name,
  isActive,
  numberOfMembers,
  onClose = noop,
}: WorkspaceItemProps): ReturnType<FC> => {
  const navigate = useNavigate();
  const workspacePath = workspaces({}).workspace({ workspaceId: id });

  const onClickEvent = useCallback(() => {
    onClose();
    navigate(workspacePath.$);
  }, [onClose, navigate, workspacePath]);

  return (
    <NavigationItem
      onClick={onClickEvent}
      icon={<Avatar name={name} roundedSquare />}
      iconStyles={avatarStyles}
    >
      <span css={gridStyles}>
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
          <span css={css(p12Regular, { textAlign: 'left' })}>
            {numberOfMembers} member{numberOfMembers === 1 ? '' : 's'}
          </span>
        </span>

        {isActive && (
          <span css={checkmarkStyles}>
            <Check />
          </span>
        )}
      </span>
    </NavigationItem>
  );
};

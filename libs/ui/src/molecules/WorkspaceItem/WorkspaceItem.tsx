/* eslint decipad/css-prop-named-variable: 0 */
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, useCallback } from 'react';
import { Avatar } from '../../atoms';
import { Check } from '../../icons';
import { cssVar, p12Regular, p14Medium } from '../../primitives';

const maxWidth = '256px';
const pencilSize = '24px';
const avatarSize = '28px';
const padding = '8px';

const gridStyles = css({
  display: 'flex',
  flexDirection: 'row',
  gap: '12px',

  width: '228px',
  maxWidth,
  marginTop: '-4px',
  marginBottom: '-4px',
});

const styles = css({
  flex: 1,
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
});

export interface WorkspaceItemProps {
  readonly id: string;
  readonly name: string;
  readonly isActive: boolean;
  readonly isPremium: boolean;
  readonly membersCount: number | null;
  readonly onSelect: (id: string) => void;
}

export const WorkspaceItem = ({
  id,
  name,
  isPremium,
  isActive,
  membersCount,
  onSelect = noop,
}: WorkspaceItemProps): ReturnType<FC> => {
  const handleNavigate = useCallback(() => {
    onSelect(id);
  }, [id, onSelect]);

  return (
    <div css={gridStyles} onClick={handleNavigate}>
      <Avatar roundedSquare name={name} useSecondLetter={false} />
      <span css={styles}>
        <strong
          css={css(
            p14Medium,

            {
              textAlign: 'left',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }
          )}
          data-testid="workspace-picker"
        >
          {name}
        </strong>
        <span
          css={css(p12Regular, {
            textAlign: 'left',
            color: cssVar('textSubdued'),
          })}
        >
          {membersCount === 1 ? 'Private workspace' : `${membersCount} members`}
        </span>
      </span>

      {isActive && (
        <span css={checkmarkStyles}>
          <Check />
        </span>
      )}
    </div>
  );
};

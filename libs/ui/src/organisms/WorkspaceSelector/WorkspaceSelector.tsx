import { css } from '@emotion/react';
import { pluralize } from '@decipad/language-utils';
import { FC, ReactNode, useState } from 'react';
import { Avatar } from '../../atoms';
import { Caret } from '../../icons';
import { cssVar, mediumShadow, p18Regular } from '../../primitives';
import * as Popover from '@radix-ui/react-popover';
import * as Styled from './styles';

type WorkspaceSelectorProps = {
  readonly name: string;
  readonly membersCount: number;
  readonly isPremium: boolean;
  readonly MenuComponent: ReactNode;
};

export const WorkspaceSelector: FC<WorkspaceSelectorProps> = ({
  name,
  membersCount,
  isPremium,
  MenuComponent,
}): ReturnType<FC> => {
  const [open, setOpen] = useState(false);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Styled.SelectorButton
          animate={open ? { scale: 0.95 } : { scale: 1 }}
          data-testid="workspace-selector-button"
        >
          <Styled.Avatar>
            <Avatar roundedSquare useSecondLetter={false} name={name} />
          </Styled.Avatar>
          <Styled.Profile>
            <Styled.Name>{name}</Styled.Name>
            <Styled.Description>
              {membersCount === 1
                ? 'Private workspace'
                : `${membersCount} ${pluralize('member', membersCount)}`}
              <Styled.Badge isPremium={isPremium}>
                {isPremium ? 'PRO' : 'FREE'}
              </Styled.Badge>
            </Styled.Description>
          </Styled.Profile>

          <span css={arrowDownButtonStyles}>
            <Caret variant="down" />
          </span>
        </Styled.SelectorButton>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content sideOffset={5}>
          <div css={workspaceSelectorStyles}>{MenuComponent}</div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

const workspaceSelectorStyles = css({
  position: 'absolute',
  minWidth: '256px',
  width: 'max-content',
  maxWidth: '50vw',
  top: '60px',
  left: '8px',
  zIndex: 2,
  backgroundColor: cssVar('backgroundMain'),
  border: `1px solid ${cssVar('borderDefault')}`,

  boxShadow: `0px 3px 24px -4px ${mediumShadow.rgba}`,
  borderRadius: '16px',
  overflow: 'hidden',
});

const nameStyles = css({
  maxWidth: '276px',
  display: 'flex',
  gap: 12,
});

const nameTextStyles = css(p18Regular, {
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

const arrowDownButtonStyles = css({
  backgroundColor: cssVar('borderDefault'),
  borderRadius: '50%',
  height: '24px',
  width: '24px',
  padding: '2px',
  flexShrink: 0,
});

const avatarStyles = css({
  height: 24,
  width: 24,
});

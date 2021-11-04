import { css } from '@emotion/react';
import { FC } from 'react';
import { Avatar, PadTopbarTooltip } from '../../atoms';

const avatarStyles = css({
  width: '28px',
  height: '28px',
  display: 'inline-block',
  marginLeft: '-6px',
  borderRadius: '9999px',
  border: '1px solid white',
});

export interface PadAvatarProps {
  name: string;
  permission: string;
  visible?: boolean;
}

export const PadAvatar = ({
  name,
  permission,
  visible = undefined,
}: PadAvatarProps): ReturnType<FC> => {
  return (
    <PadTopbarTooltip name={name} permission={permission} visible={visible}>
      <div css={avatarStyles}>
        <Avatar name={name} primary={permission !== 'ADMIN'} />
      </div>
    </PadTopbarTooltip>
  );
};

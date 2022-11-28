/* eslint-disable no-underscore-dangle */
import { Avatar } from '@decipad/ui';
import { css } from '@emotion/react';
import { FC } from 'react';
import { OpaqueColor, shortAnimationDuration } from '../../primitives';

const avatarSize = '30px';
const avatarMarginLeft = '5px';

const remoteAvatarStyles = css({
  position: 'absolute',
  right: `calc(-${avatarSize} - ${avatarMarginLeft})`,
  width: avatarSize,
  height: avatarSize,
  transition: `top ${shortAnimationDuration} ease-in-out`,
});

interface RemoteAvatarProps {
  name: string;
  top: number;
  backgroundColor: OpaqueColor;
}

export const RemoteAvatar: FC<RemoteAvatarProps> = ({
  name,
  top,
  backgroundColor,
}) => {
  return (
    <div css={[remoteAvatarStyles, { top: `${top}px` }]}>
      <Avatar name={name} backgroundColor={backgroundColor} />
    </div>
  );
};

/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { Avatar } from '..';
import { NotebookAvatar } from '../../molecules/NotebookAvatars/NotebookAvatars';
import { ellipsis, p12Medium, p14Medium } from '../../primitives';

export const CollabMember: React.FC<{ avatar: NotebookAvatar }> = ({
  avatar: { user },
}) => {
  return (
    <>
      <div css={avatarStyles}>
        <Avatar
          name={user.name}
          email={user.email || ''}
          useSecondLetter={false}
        />
      </div>
      {user.email === user.name ? (
        <div css={userDetailsStyles}>
          <div css={css(p12Medium, ellipsis)} title={user.email ?? undefined}>
            {user.email}
          </div>
        </div>
      ) : (
        <div css={userDetailsStyles}>
          <div css={css(p14Medium, ellipsis)} title={user.name}>
            {user.name}
          </div>
          <div css={css(p12Medium, ellipsis)} title={user.email ?? undefined}>
            {user.email}
          </div>
        </div>
      )}
    </>
  );
};

const avatarStyles = css({
  width: '28px',
  height: '28px',
});

const userDetailsStyles = css({
  maxWidth: 225,
  flex: '1 0 auto',
  minWidth: 0,
});

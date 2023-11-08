/* eslint decipad/css-prop-named-variable: 0 */
import { Avatar, p14Regular } from '@decipad/ui';

import { User } from '@decipad/interfaces';
import { useSession } from 'next-auth/react';
import { css } from '@emotion/react';
import { cssVar } from '../../primitives';
import { ChatMarkdownRenderer } from '../ChatMarkdownRenderer/ChatMarkdownRenderer';
import { UserMessage } from '@decipad/react-contexts';

const wrapperStyles = css({
  display: 'flex',
  padding: '8px 0px',
  width: '100%',
  gap: 8,
});

const avatarStyles = css({
  width: 28,
  height: 28,
  margin: '2px 0px',
  flexShrink: 0,
});

const contentStyles = css(p14Regular, {
  width: '100%',
  lineHeight: '20px',
  padding: '2px 6px',
  backgroundColor: cssVar('backgroundDefault'),
  color: cssVar('textHeavy'),
  borderRadius: 8,

  '& p': {
    padding: 6,
    margin: 0,
  },
});

type Props = {
  readonly message: UserMessage;
};

export const ChatUserMessage: React.FC<Props> = ({ message }) => {
  const { data: session } = useSession();
  const user = session?.user as User;
  const { name, image } = user;

  const { content, timestamp } = message;

  return (
    <div css={wrapperStyles}>
      <div css={avatarStyles}>
        <Avatar name={name} imageHash={image} useSecondLetter={false} />
      </div>
      <div css={contentStyles}>
        <ChatMarkdownRenderer content={content} />
        {timestamp}
      </div>
    </div>
  );
};

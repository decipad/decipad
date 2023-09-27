/* eslint decipad/css-prop-named-variable: 0 */
import { Avatar } from '@decipad/ui';
import * as styles from './styles';
import { useSession } from 'next-auth/react';
import { User } from '@decipad/interfaces';

type AssistantUserMessageProps = {
  readonly text: string;
};

export const AssistantUserMessage: React.FC<AssistantUserMessageProps> = ({
  text,
}) => {
  // TODO: This could probably be part of the message object
  const { data: session } = useSession();
  const user = session?.user as User;
  const { name, image } = user;

  return (
    <div css={styles.userMessageWrapper}>
      <div css={styles.userMessageAvatar}>
        <Avatar name={name} imageHash={image} useSecondLetter={false} />
      </div>
      <div css={styles.userMessageContent}>
        <p>{text}</p>
      </div>
    </div>
  );
};

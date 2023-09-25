/* eslint decipad/css-prop-named-variable: 0 */
import { AssistantAIMessage } from './AssistantAIMessage';
import { AssistantUserMessage } from './AssistantUserMessage';
import { Message } from './messagesMock';

import * as styles from './styles';

type AssistantMessageListProps = {
  readonly messages: Message[];
};

export const AssistantMessageList: React.FC<AssistantMessageListProps> = ({
  messages,
}) => {
  return (
    <div css={styles.messageListWrapper}>
      <div css={styles.messageList}>
        {messages.map((message) => {
          const { id, role, text } = message;
          return (
            (role === 'user' && (
              <AssistantUserMessage key={id} text={text} />
            )) ||
            (role === 'assistant' && (
              <AssistantAIMessage key={id} text={text} />
            ))
          );
        })}
      </div>
    </div>
  );
};

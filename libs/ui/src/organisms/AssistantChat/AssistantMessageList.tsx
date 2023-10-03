/* eslint decipad/css-prop-named-variable: 0 */
import { noop } from '@decipad/utils';
import { AssistantAIMessage } from './AssistantAIMessage';
import { AssistantUserMessage } from './AssistantUserMessage';
import { Message } from './AssistantChat';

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
          const { id, role, content } = message;
          return (
            (role === 'user' && (
              <AssistantUserMessage key={id} text={content as string} />
            )) ||
            (role === 'assistant' && (
              <AssistantAIMessage
                key={id}
                text={content as string}
                hasInsertActions={true}
                isGenerating={false}
                handleInsert={noop}
                handleStopGenerating={noop}
              />
            ))
          );
        })}
      </div>
    </div>
  );
};

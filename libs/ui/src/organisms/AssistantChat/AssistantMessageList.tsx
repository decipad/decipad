/* eslint decipad/css-prop-named-variable: 0 */
import { noop } from '@decipad/utils';
import { AssistantAIMessage } from './AssistantAIMessage';
import { AssistantUserMessage } from './AssistantUserMessage';

import * as styles from './styles';
import { StoredMessage, useAIChatHistory } from '@decipad/react-contexts';

type AssistantMessageListProps = {
  readonly messages: StoredMessage[];
};

export const AssistantMessageList: React.FC<AssistantMessageListProps> = ({
  messages,
}) => {
  const rateResponse = useAIChatHistory((state) => state.rateResponse);
  const ratedResponses = useAIChatHistory((state) => state.ratedResponses);

  const likeResponse = (id: string) => {
    rateResponse(id, 'like');
  };

  const dislikeResponse = (id: string) => {
    rateResponse(id, 'dislike');
  };

  return (
    <div css={styles.messageListWrapper}>
      <div css={styles.messageList}>
        {messages.map((message) => {
          const { id, role, text, hasInsertActions } = message;
          return (
            (role === 'user' && (
              <AssistantUserMessage key={id} text={text} />
            )) ||
            (role === 'assistant' && (
              <AssistantAIMessage
                key={id}
                text={text}
                hasInsertActions={hasInsertActions || false}
                rating={
                  ratedResponses.find((response) => response.messageId === id)
                    ?.rating
                }
                handleInsert={noop}
                handleLikeResponse={() => likeResponse(id)}
                handleDislikeResponse={() => dislikeResponse(id)}
                handleRegenerateResponse={noop}
              />
            ))
          );
        })}
      </div>
    </div>
  );
};

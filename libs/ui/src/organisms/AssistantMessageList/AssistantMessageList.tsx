/* eslint decipad/css-prop-named-variable: 0 */
import { AssistantUserMessage, AssistantAIMessage } from '@decipad/ui';

import {
  FunctionCallAssistantMessage,
  Message,
  useAIChatHistory,
} from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { deciOverflowYStyles } from '../../styles/scrollbars';
import { AssistantIntegrationMessage } from '../../molecules/AssistantIntegrationMessage/AssistantIntegrationMessage';
import { TDescendant, TOperation } from '@udecode/plate';

const wrapperStyles = css(
  {
    position: 'relative',
    overflowX: 'hidden',
    width: 640,
    height: '100%',
    display: 'flex',
    flexDirection: 'column-reverse',
  },
  deciOverflowYStyles
);

const listStyles = css({
  display: 'flex',
  flexDirection: 'column',
  padding: '8px 16px',
  width: 632,
});

type AssistantMessageListProps = {
  readonly messages: Message[];
  readonly notebookId: string;
  readonly handleLikeResponse: (id: string) => void;
  readonly handleDislikeResponse: (id: string) => void;
  readonly handleRegenerateResponse: (id: string) => void;
  readonly insertNode: (ops: TDescendant) => void;
};

export const AssistantMessageList: React.FC<AssistantMessageListProps> = ({
  messages,
  notebookId,
  handleLikeResponse,
  handleDislikeResponse,
  handleRegenerateResponse,
  insertNode,
}) => {
  const ratedResponses = useAIChatHistory((state) => state.ratedResponses);

  return (
    <div css={wrapperStyles}>
      <div css={listStyles} data-testid="assistant-message-list">
        {messages.map((message, index, array) => {
          const { id, role, type } = message;

          const responseRating = ratedResponses.find(
            (response) => response.messageId === id
          )?.rating;

          if (role === 'user') {
            return (
              <AssistantUserMessage key={id} text={message.content || ''} />
            );
          }
          const isAssistantMessage =
            role === 'assistant' && 'content' in message;
          if (!isAssistantMessage) {
            return null;
          }

          if (
            role === 'assistant' &&
            'content' in message &&
            'function_call' in message
          ) {
            const m = message as FunctionCallAssistantMessage;
            if (m.function_call.name !== 'fetch_external_data') return;
            return (
              <AssistantIntegrationMessage
                key={id}
                notebookId={notebookId}
                type={type}
                envVarNames={m.function_call.arguments.envVars}
                text={m.function_call.arguments.function_body}
                rating={responseRating}
                canRegenerate={index === array.length - 1}
                handleLikeResponse={() => handleLikeResponse(id)}
                handleDislikeResponse={() => handleDislikeResponse(id)}
                handleRegenerateResponse={() => handleRegenerateResponse(id)}
                insertNode={insertNode}
              />
            );
          }
          return (
            <AssistantAIMessage
              key={id}
              type={type}
              text={message.content}
              rating={responseRating}
              canRegenerate={index === array.length - 1}
              handleLikeResponse={() => handleLikeResponse(id)}
              handleDislikeResponse={() => handleDislikeResponse(id)}
              handleRegenerateResponse={() => handleRegenerateResponse(id)}
            />
          );
        })}
      </div>
    </div>
  );
};

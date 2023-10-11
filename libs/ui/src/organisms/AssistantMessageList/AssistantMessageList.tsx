/* eslint decipad/css-prop-named-variable: 0 */
import {
  AssistantUserMessage,
  AssistantAIMessage,
  p14Regular,
} from '@decipad/ui';

import { componentCssVars } from '../../primitives';

import { Message, useAIChatHistory } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { deciOverflowYStyles } from '../../styles/scrollbars';
import { AssistantUpdateMessage } from '../../molecules/AssistantUpdateMessage/AssistantUpdateMessage';

const wrapperStyles = css(
  {
    position: 'relative',
    overflowX: 'hidden',
    width: 640,
    height: '100%',
    display: 'flex',
    flexDirection: 'column-reverse',
    backgroundColor: componentCssVars('AIAssistantBackgroundColor'),
  },
  deciOverflowYStyles
);

const listStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  padding: '8px 0px',
  width: '100%',
});

const loadingTextStyles = css(p14Regular, {
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  height: 44,
  padding: '0px 24px',
  color: componentCssVars('AIAssistantTextSubduedColor'),
});

type AssistantMessageListProps = {
  readonly messages: Message[];
  readonly isLoading: boolean;
  readonly handleLikeResponse: (id: string) => void;
  readonly handleDislikeResponse: (id: string) => void;
  readonly handleRegenerateResponse: (id: string) => void;
};

export const AssistantMessageList: React.FC<AssistantMessageListProps> = ({
  messages,
  isLoading,
  handleLikeResponse,
  handleDislikeResponse,
  handleRegenerateResponse,
}) => {
  const ratedResponses = useAIChatHistory((state) => state.ratedResponses);

  return (
    <div css={wrapperStyles}>
      <div css={listStyles} data-testid="assistant-message-list">
        {messages.map((message) => {
          //
          const { id, role, content, function_call: functionCall } = message;

          const responseRating = ratedResponses.find(
            (response) => response.messageId === id
          )?.rating;

          if (role === 'user') {
            return <AssistantUserMessage key={id} text={content || ''} />;
          }

          if (
            role === 'assistant' &&
            functionCall &&
            functionCall.name === 'make_changes'
          ) {
            return <AssistantUpdateMessage key={id} />;
          }

          return (
            <AssistantAIMessage
              key={id}
              text={content}
              rating={responseRating}
              handleLikeResponse={() => handleLikeResponse(id)}
              handleDislikeResponse={() => handleDislikeResponse(id)}
              handleRegenerateResponse={() => handleRegenerateResponse(id)}
            />
          );
        })}
        {isLoading && <p css={loadingTextStyles}>Generating response...</p>}
      </div>
    </div>
  );
};

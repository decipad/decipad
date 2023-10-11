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
  readonly isGeneratingResponse: boolean;
  readonly handleLikeResponse: (id: string) => void;
  readonly handleDislikeResponse: (id: string) => void;
  readonly handleRegenerateResponse: (id: string) => void;
};

export const AssistantMessageList: React.FC<AssistantMessageListProps> = ({
  messages,
  isGeneratingResponse,
  handleLikeResponse,
  handleDislikeResponse,
  handleRegenerateResponse,
}) => {
  const ratedResponses = useAIChatHistory((state) => state.ratedResponses);

  return (
    <div css={wrapperStyles}>
      <div css={listStyles} data-testid="assistant-message-list">
        {messages.map((message, index, array) => {
          const { id, role, type, content } = message;

          const responseRating = ratedResponses.find(
            (response) => response.messageId === id
          )?.rating;

          return (
            (role === 'user' && (
              <AssistantUserMessage key={id} text={content || ''} />
            )) ||
            (role === 'assistant' && (
              <AssistantAIMessage
                key={id}
                type={type}
                text={
                  content ||
                  'No content for some reason, let me see how often it happens (Dmytro)'
                }
                rating={responseRating}
                canRegenerate={index === array.length - 1}
                handleLikeResponse={() => handleLikeResponse(id)}
                handleDislikeResponse={() => handleDislikeResponse(id)}
                handleRegenerateResponse={() => handleRegenerateResponse(id)}
              />
            )) ||
            (role === 'notebook' && <></>)
          );
        })}
        {isGeneratingResponse && (
          <p css={loadingTextStyles}>Generating response...</p>
        )}
      </div>
    </div>
  );
};

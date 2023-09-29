/* eslint decipad/css-prop-named-variable: 0 */
import { noop } from '@decipad/utils';
import {
  AssistantUserMessage,
  AssistantAIMessage,
  componentCssVars,
} from '@decipad/ui';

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
    backgroundColor: componentCssVars('AIAssistantBackgroundColor'),
  },
  deciOverflowYStyles
);

const listStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
  padding: '8px 0px',
  width: '100%',
});

type AssistantMessageListProps = {
  readonly messages: Message[];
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
    <div css={wrapperStyles}>
      <div css={listStyles}>
        {messages.map((message) => {
          const { id, role, text, actions } = message;

          const responseRating = ratedResponses.find(
            (response) => response.messageId === id
          )?.rating;

          return (
            (role === 'user' && (
              <AssistantUserMessage key={id} text={text} />
            )) ||
            (role === 'assistant' && (
              <AssistantAIMessage
                key={id}
                text={text}
                hasInsertActions={actions.length > 0}
                rating={responseRating}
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

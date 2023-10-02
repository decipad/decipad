/* eslint decipad/css-prop-named-variable: 0 */

import { mockGetResponse, mockSendMessage } from './aiMessagesMock';

import {
  AIResponseRating,
  Message,
  RatedAIResponse,
} from '@decipad/react-contexts';
import {
  AssistantChatHeader,
  AssistantMessageInput,
  AssistantMessageList,
} from '@decipad/ui';
import { css } from '@emotion/react';
import { useState } from 'react';

import { cssVar } from '../../primitives';

const wrapperStyles = css({
  position: 'relative',
  display: 'grid',
  overflow: 'hidden',
  gridTemplateRows: '44px auto 44px',
  height: '100%',
  width: '100%',
  backgroundColor: cssVar('backgroundDefault'),
  gap: 2,
});

type AssistantChatProps = {
  readonly messages: Message[];
  readonly ratedResponses: RatedAIResponse[];
  readonly addMessage: (message: Message) => void;
  readonly deleteMessage: (id: string) => void;
  readonly clearMessages: () => void;
  readonly rateResponse: (id: string, rating: AIResponseRating) => void;
};

export const AssistantChat: React.FC<AssistantChatProps> = ({
  messages,
  ratedResponses,
  addMessage,
  deleteMessage,
  clearMessages,
  rateResponse,
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async (text: string) => {
    const newMessage = await mockSendMessage(text);
    addMessage(newMessage);
    setIsLoading(true);
    const newResponse = await mockGetResponse(newMessage.id);
    setIsLoading(false);
    addMessage(newResponse);
  };

  const handleRegenerateResponse = async (id: string) => {
    deleteMessage(id);
    setIsLoading(true);
    const newResponse = await mockGetResponse(id);
    setIsLoading(false);
    addMessage(newResponse);
  };

  const handleLikeResponse = (id: string) => {
    rateResponse(id, 'like');
  };

  const handleDislikeResponse = (id: string) => {
    rateResponse(id, 'dislike');
  };

  return (
    <>
      <div
        css={{
          position: 'fixed',
          left: 80,
          top: 80,
          background: '#fafafa',
          color: '#000',
          width: 320,
          padding: 16,
          zIndex: 9999,
        }}
      >
        {ratedResponses.map((response) => (
          <div key={response.messageId} css={{ marginBottom: 8 }}>
            <p>Original: {response.body.userMessage}</p>
            <p>Response: {response.body.responseMessage}</p>
            <p>Rating: {response.rating}</p>
          </div>
        ))}
      </div>
      <div css={wrapperStyles}>
        <AssistantChatHeader onClear={clearMessages} />
        <AssistantMessageList
          messages={messages}
          isLoading={isLoading}
          handleLikeResponse={handleLikeResponse}
          handleDislikeResponse={handleDislikeResponse}
          handleRegenerateResponse={handleRegenerateResponse}
        />
        <AssistantMessageInput onSubmit={handleSendMessage} />
      </div>
    </>
  );
};

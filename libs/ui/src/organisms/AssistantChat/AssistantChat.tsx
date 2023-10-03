/* eslint decipad/css-prop-named-variable: 0 */
import { ChatCompletionMessageParam } from 'openai/resources/chat';
import { useState } from 'react';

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

import { cssVar } from '../../primitives';
import { nanoid } from 'nanoid';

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
  readonly notebookId: string;
  readonly messages: Message[];
  readonly ratedResponses: RatedAIResponse[];
  readonly addMessage: (message: Message) => void;
  readonly deleteMessage: (id: string) => void;
  readonly clearMessages: () => void;
  readonly rateResponse: (id: string, rating: AIResponseRating) => void;
};

export const AssistantChat: React.FC<AssistantChatProps> = ({
  notebookId,
  messages,
  ratedResponses,
  addMessage,
  deleteMessage,
  clearMessages,
  rateResponse,
}) => {
  const [isLoading, setIsLoading] = useState(false);

  // TODO: change this so we only send last user message
  const getAssistantResponse = async (
    chatId: string,
    updatedMessages: Message[],
    userMessageId: string
  ) => {
    fetch(`/api/ai/chat/${chatId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(
        updatedMessages.map((message) => {
          const { id: _id, replyTo: _replyTo, ...rest } = message;
          return rest;
        })
      ),
    })
      .then((res) => {
        return res.json();
      })
      .then((res: ChatCompletionMessageParam) => {
        const message: Message = {
          ...res,
          role: 'assistant',
          id: nanoid(),
          replyTo: userMessageId,
        };
        addMessage(message);
      })
      .catch(() => {
        // TODO handle errors
      });
  };

  const handleSendMessage = async (content: string) => {
    const newMessage: Message = {
      role: 'user',
      content,
      id: nanoid(),
    };

    const updatedMessages = [...messages, newMessage];

    addMessage(newMessage);
    setIsLoading(true);

    await getAssistantResponse(notebookId, updatedMessages, newMessage.id);

    setIsLoading(false);
  };

  const handleRegenerateResponse = async (id: string) => {
    deleteMessage(id);
    setIsLoading(true);
    // const newResponse = await mockGetResponse(id);
    setIsLoading(false);
    // addMessage(newResponse);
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

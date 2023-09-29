/* eslint decipad/css-prop-named-variable: 0 */

import { mockGetResponse, mockSendMessage } from './messagesMock';

import { Message, RatedResponse, StoredMessage } from '@decipad/react-contexts';
import {
  AssistantChatHeader,
  AssistantMessageInput,
  AssistantMessageList,
  cssVar,
} from '@decipad/ui';
import { css } from '@emotion/react';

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
  readonly messages: StoredMessage[];
  readonly ratedResponses: RatedResponse[];
  readonly addMessage: (message: Message) => void;
  readonly clearMessages: () => void;
};

export const AssistantChat: React.FC<AssistantChatProps> = ({
  messages,
  ratedResponses,
  addMessage,
  clearMessages,
}) => {
  const handleSendMessage = async (text: string) => {
    const newMessage = await mockSendMessage(text);
    addMessage(newMessage);
    const newRespose = await mockGetResponse(newMessage.id);
    addMessage(newRespose);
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
            <p>Original: {response.originalMessage}</p>
            <p>Response: {response.responseMessage}</p>
            <p>Rating: {response.rating}</p>
          </div>
        ))}
      </div>
      <div css={wrapperStyles}>
        <AssistantChatHeader onClear={clearMessages} />
        <AssistantMessageList messages={messages} />
        <AssistantMessageInput onSubmit={handleSendMessage} />
      </div>
    </>
  );
};

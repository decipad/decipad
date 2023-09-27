/* eslint decipad/css-prop-named-variable: 0 */
import { AssistantMessageList } from './AssistantMessageList';
import * as styles from './styles';
import { messages as initialMessages, mockSendMessage } from './messagesMock';
import { useState } from 'react';
import { AssistantChatInput } from './AssistantChatInput';

export const AssistantChat: React.FC = () => {
  // ? These would be fetched from the backend and passed as prop
  const [messages, setMessages] = useState(initialMessages);

  const handleSendMessage = async (text: string) => {
    const newMessage = await mockSendMessage(text);

    setMessages([...messages, newMessage]);
  };

  return (
    <div css={styles.chatWrapper}>
      <AssistantMessageList messages={messages} />
      <AssistantChatInput onSubmit={handleSendMessage} />
    </div>
  );
};

/* eslint decipad/css-prop-named-variable: 0 */
import { AssistantMessageList } from './AssistantMessageList';
import * as styles from './styles';
import { Message, messages as initialMessages } from './messagesMock';
import { useState } from 'react';
import { AssistantChatInput } from './AssistantChatInput';

export const AssistantChat: React.FC = () => {
  const [messages, setMessages] = useState(initialMessages);

  const handleSubmit = (text: string) => {
    const newMessage: Message = {
      id: messages.length + 1,
      role: 'user',
      text,
    };
    setMessages([...messages, newMessage]);
  };

  return (
    <div css={styles.chatWrapper}>
      <AssistantMessageList messages={messages} />

      <AssistantChatInput onSubmit={handleSubmit} />
    </div>
  );
};

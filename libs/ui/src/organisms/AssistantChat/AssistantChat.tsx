/* eslint decipad/css-prop-named-variable: 0 */
import { ChatCompletionMessageParam } from 'openai/resources/chat';
import { useEffect, useState } from 'react';
import { AssistantMessageList } from './AssistantMessageList';
import * as styles from './styles';
import { AssistantChatInput } from './AssistantChatInput';

export type Message = ChatCompletionMessageParam & { id: number };

export const AssistantChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inflight, setInflight] = useState<
    ChatCompletionMessageParam | 'loading' | 'empty'
  >('empty');

  useEffect(() => {
    if (typeof inflight !== 'string') {
      setMessages([...messages, { ...inflight, id: messages.length + 1 }]);
      setInflight('empty');
    }
  }, [inflight]);

  const handleSendMessage = (content: string) => {
    const newMessage: ChatCompletionMessageParam = {
      role: 'user',
      content,
    };

    const updatedMessages = [
      ...messages,
      { ...newMessage, id: messages.length + 1 },
    ];

    setMessages(updatedMessages);

    fetch('/api/ai/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(
        updatedMessages.map((msg) => {
          const { id, ...rest } = msg;
          return rest;
        })
      ),
    })
      .then((res) => {
        return res.json();
      })
      .then((msg: ChatCompletionMessageParam) => {
        setInflight(msg);
      })
      .catch((e) => {
        // TODO handle errors
      });
  };

  return (
    <div css={styles.chatWrapper}>
      <AssistantMessageList messages={messages} />
      <AssistantChatInput onSubmit={handleSendMessage} />
    </div>
  );
};

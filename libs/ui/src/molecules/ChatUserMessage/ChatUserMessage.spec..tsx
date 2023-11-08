import { render } from '@testing-library/react';
import { SessionProvider } from 'next-auth/react';

import { ChatUserMessage } from './ChatUserMessage';
import { UserMessage } from '@decipad/react-contexts';

it('renders text in message', () => {
  const newMessage: UserMessage = {
    id: '1',
    role: 'user',
    type: 'message',
    content: 'Hello',
    timestamp: Date.now(),
  };
  const { getByText } = render(
    <SessionProvider
      session={{
        user: { name: 'decipad', image: '' },
        expires: new Date(Date.now() + 100000000).toISOString(),
      }}
    >
      <ChatUserMessage message={newMessage} />
    </SessionProvider>
  );
  expect(getByText('Hello')).toBeVisible();
});

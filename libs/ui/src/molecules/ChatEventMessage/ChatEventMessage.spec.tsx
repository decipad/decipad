import { render } from '@testing-library/react';

import { ChatEventMessage } from './ChatEventMessage';

it('renders text in message', () => {
  const { getByText } = render(<ChatEventMessage text="Hello" />);
  expect(getByText('Hello')).toBeVisible();
});

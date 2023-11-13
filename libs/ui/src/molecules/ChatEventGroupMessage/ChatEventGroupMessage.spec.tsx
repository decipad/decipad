import { render } from '@testing-library/react';

import { ChatEventMessage } from './ChatEventGroupMessage';

it('renders text in message', () => {
  const { getByText } = render(<ChatEventMessage text="Hello" />);
  expect(getByText('Hello')).toBeVisible();
});

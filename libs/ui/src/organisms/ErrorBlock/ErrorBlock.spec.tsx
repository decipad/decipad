import { render } from '@testing-library/react';
import { ErrorBlock } from '..';

it('renders error ref', () => {
  const { getByText } = render(<ErrorBlock errorRef="Hello world" />);
  expect(getByText('Hello world')).not.toBe(null);
});

import { render } from '@testing-library/react';
import { Tooltip } from './Tooltip';

it('renders the trigger button', () => {
  const { getByText } = render(
    <Tooltip button={<button>hover me</button>}>
      <div>John Doe</div>
    </Tooltip>
  );

  expect(getByText('hover me')).toBeVisible();
});

it('renders the tooltip on focus', async () => {
  const { getByText } = render(
    <Tooltip button={<button>click me</button>}>
      <div>John Doe</div>
    </Tooltip>
  );

  getByText('click me').focus();

  expect(getByText('John Doe')).toBeVisible();
});

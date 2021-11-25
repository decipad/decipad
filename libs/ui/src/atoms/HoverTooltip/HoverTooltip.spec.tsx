import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { HoverTooltip } from './HoverTooltip';

it('renders trigger', () => {
  const { getByText } = render(<HoverTooltip trigger={<span>Trigger</span>} />);
  expect(getByText('Trigger')).toBeInTheDocument();
});

it('renders tooltip when hovering the trigger', async () => {
  const { findByText, getByText, queryByText } = render(
    <HoverTooltip trigger={<span>Trigger</span>}>Content</HoverTooltip>
  );

  expect(await queryByText('Content')).toBeNull();

  userEvent.hover(getByText('Trigger'));

  expect(await findByText('Content')).toBeInTheDocument();
});

import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PadSharingPopUp } from './PadSharingPopUp';

describe('Pad Sharing Pop Up', () => {
  it('renders the pad link', () => {
    const { getByRole, getByText } = render(
      <PadSharingPopUp link="peanut-butter-jelly-time-peanut-" />
    );
    userEvent.click(getByRole('checkbox'));
    expect(getByText('peanut-butter-jelly-time-peanut-')).toBeVisible();
  });
});

import { render } from '@testing-library/react';
import { PadSharingPopUp } from './PadSharingPopUp';

describe('Pad Sharing Pop Up', () => {
  it('renders the share menu', () => {
    const { getByText } = render(
      <PadSharingPopUp link="peanut-butter-jelly-time-peanut-" />
    );
    expect(getByText('Share public link')).toBeTruthy();
    expect(getByText('Enable to share links with the public')).toBeTruthy();
  });
});

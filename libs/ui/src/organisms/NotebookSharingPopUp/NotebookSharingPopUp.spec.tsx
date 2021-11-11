import { render } from '@testing-library/react';
import { NotebookSharingPopUp } from './NotebookSharingPopUp';

describe('Pad Sharing Pop Up', () => {
  it('renders the share menu', () => {
    const { getByText } = render(
      <NotebookSharingPopUp link="peanut-butter-jelly-time-peanut-" />
    );
    expect(getByText('Share public link')).toBeTruthy();
    expect(getByText('Enable to share links with the public')).toBeTruthy();
  });
});

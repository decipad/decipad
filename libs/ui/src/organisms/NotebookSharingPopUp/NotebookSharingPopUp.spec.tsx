import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NotebookSharingPopUp } from './NotebookSharingPopUp';

describe('Pad Sharing Pop Up', () => {
  it('renders the share menu', () => {
    const { getByText } = render(
      <NotebookSharingPopUp link="peanut-butter-jelly-time-peanut-" />
    );
    expect(getByText('Share public link')).toBeTruthy();
    expect(getByText('Enable to share links with the public')).toBeTruthy();
  });

  it('does not initially render the link', () => {
    const { queryByText } = render(
      <NotebookSharingPopUp link="peanut-butter-jelly-time-peanut-" />
    );

    expect(queryByText('peanut-butter-jelly-time-peanut-')).toBeNull();
  });

  it('renders the share link after toggling on sharing', () => {
    const { getByText, getByRole } = render(
      <NotebookSharingPopUp link="peanut-butter-jelly-time-peanut-" />
    );

    userEvent.click(getByRole('checkbox'));

    expect(getByText('peanut-butter-jelly-time-peanut-')).toBeInTheDocument();
  });
});

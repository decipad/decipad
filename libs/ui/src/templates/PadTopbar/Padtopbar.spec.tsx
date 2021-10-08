import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { PadTopbar } from './PadTopbar';

describe('Pad Top bar', () => {
  it('renders workspace and pad name', () => {
    const { getByText } = render(
      <BrowserRouter>
        <PadTopbar
          workspaceId="1"
          padName="hello"
          workspaceName="world"
          name="John Doe"
          email="johndoe123@gmail.com"
          shareMenuLink="1"
          shareMenuOpen={false}
          shareModalOnClose={() => null}
        />
      </BrowserRouter>
    );

    expect(getByText('hello')).toBeTruthy();
    expect(getByText('world')).toBeTruthy();
  });

  it('renders a button to open the share modal', () => {
    const handleShareButtonClick = jest.fn();
    const { getByText } = render(
      <BrowserRouter>
        <PadTopbar
          workspaceId="1"
          padName="hello"
          workspaceName="world"
          name="John Doe"
          email="johndoe123@gmail.com"
          shareMenuLink="1"
          shareMenuOpen={false}
          shareModalOnClose={() => null}
          enableShare={true}
          shareButtonOnClick={handleShareButtonClick}
        />
      </BrowserRouter>
    );
    userEvent.click(getByText('Share'));
    expect(handleShareButtonClick).toHaveBeenCalled();
  });
});

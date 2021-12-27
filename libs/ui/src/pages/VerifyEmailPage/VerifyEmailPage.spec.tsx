import { render } from '@testing-library/react';
import { VerifyEmailPage } from './VerifyEmailPage';

describe('Email confirmation page', () => {
  it('renders the correct title', () => {
    const { getByText } = render(<VerifyEmailPage />);

    expect(getByText(/check your email/i)).toBeInTheDocument();
  });

  it('renders a back to login page button', () => {
    const { getByRole } = render(<VerifyEmailPage />);

    expect(getByRole('link')).toHaveAttribute('href', '/');
  });
});

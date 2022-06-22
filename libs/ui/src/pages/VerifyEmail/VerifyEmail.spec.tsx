import { render, screen } from '@testing-library/react';
import { VerifyEmail } from './VerifyEmail';

describe('Email confirmation page', () => {
  it('renders the correct title', () => {
    render(<VerifyEmail />);

    expect(screen.getByText(/check.+email/i)).toBeInTheDocument();
  });

  it('renders a back to login page button', () => {
    render(<VerifyEmail />);

    expect(screen.getByRole('link')).toHaveAttribute('href', '/');
  });
});

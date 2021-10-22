import { render } from '@testing-library/react';
import { BackButton } from './BackButton';

describe('Back Button', () => {
  it('renders the left arrow icon', () => {
    const { getByTitle } = render(<BackButton />);

    expect(getByTitle(/left arrow/i)).toBeInTheDocument();
  });
});

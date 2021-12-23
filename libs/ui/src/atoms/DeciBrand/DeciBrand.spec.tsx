import { render } from '@testing-library/react';
import { DeciBrand } from './DeciBrand';

describe('Deci Brand atom', () => {
  it('renders the svg inside the wrapper div', () => {
    const { getByTitle } = render(<DeciBrand />);

    expect(getByTitle(/deci brand/i)).toBeInTheDocument();
  });
});

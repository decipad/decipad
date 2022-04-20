import { render } from '@testing-library/react';
import { brand500 } from '../../primitives';
import { Caption } from './Caption';

describe('Caption Molecule', () => {
  it('renders the children', () => {
    const { getByText } = render(
      <Caption icon={'Refresh'} iconColor={brand500}>
        children
      </Caption>
    );
    expect(getByText('children')).toBeInTheDocument();
  });

  it('renders a default icon', () => {
    const { getByTitle } = render(
      <Caption icon={'Refresh'} iconColor={brand500}>
        children
      </Caption>
    );
    expect(getByTitle(/Refresh/i)).toBeInTheDocument();
  });
});

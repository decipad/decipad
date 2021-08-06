import { render } from '@testing-library/react';
import { Default } from './Bold.stories';

describe('Bold Leaf', () => {
  it('renders the text', () => {
    const { getByText } = render(<Default text="Bold" />);
    getByText('Bold');
  });
});

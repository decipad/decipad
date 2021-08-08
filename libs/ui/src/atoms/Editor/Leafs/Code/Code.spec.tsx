import { render } from '@testing-library/react';
import { Default } from './Code.stories';

describe('Code Leaf', () => {
  it('renders the text', () => {
    const { getByText } = render(<Default text="Code" />);
    getByText('Code');
  });
});

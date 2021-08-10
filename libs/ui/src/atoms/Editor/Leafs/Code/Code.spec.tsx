import { render } from '@testing-library/react';
import { Normal } from './Code.stories';

describe('Code Leaf', () => {
  it('renders the text', () => {
    const { getByText } = render(<Normal text="Code" />);
    getByText('Code');
  });
});

import { render } from '@testing-library/react';
import { Default } from './Underline.stories';

describe('Underline Leaf', () => {
  it('renders the text', () => {
    const { getByText } = render(<Default text="Underline" />);
    getByText('Underline');
  });
});

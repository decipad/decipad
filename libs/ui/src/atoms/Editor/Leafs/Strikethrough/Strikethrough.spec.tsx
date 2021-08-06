import { render } from '@testing-library/react';
import { Default } from './Strikethrough.stories';

describe('Strikethrough Leaf', () => {
  it('renders the text', () => {
    const { getByText } = render(<Default text="Strikethrough" />);
    getByText('Strikethrough');
  });
});

import { it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { EditorBlock } from './EditorBlock';

it('renders the children', () => {
  const { container } = render(
    <EditorBlock isReadOnly={false} blockKind="paragraph">
      children
    </EditorBlock>
  );
  expect(container).toHaveTextContent('children');
});

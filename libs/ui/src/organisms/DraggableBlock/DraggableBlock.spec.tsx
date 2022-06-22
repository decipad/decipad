import { findParentWithStyle } from '@decipad/dom-test-utils';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { DraggableBlock } from './DraggableBlock';

const props: ComponentProps<typeof DraggableBlock> = {
  blockKind: 'paragraph',
  children: <p>block</p>,
};

it('opens the menu when clicking the drag handle', async () => {
  render(<DraggableBlock {...props} />);
  expect(screen.queryByTitle(/delete/i)).not.toBeInTheDocument();

  await userEvent.click(screen.getByTitle(/drag/i));
  expect(screen.getByTitle(/delete/i)).toBeInTheDocument();
});

it('changes opacity when being dragged', () => {
  const { rerender } = render(
    <DraggableBlock {...props} isBeingDragged={false} />
  );
  const normalOpacity = findParentWithStyle(
    screen.getByText('block'),
    'opacity'
  )?.opacity;

  rerender(<DraggableBlock {...props} isBeingDragged />);
  const beingDraggedOpacity = findParentWithStyle(
    screen.getByText('block'),
    'opacity'
  )?.opacity;
  expect(beingDraggedOpacity).not.toEqual(normalOpacity);
});

it('does not render a drop line by default', () => {
  render(<DraggableBlock {...props} dropLine={undefined} />);
  expect(screen.queryByLabelText(/drop/i)).not.toBeInTheDocument();
});
/* eslint-disable no-bitwise */
it('can render a drop line above the block', () => {
  render(<DraggableBlock {...props} dropLine="top" />);
  expect(
    screen
      .getByText('block')
      .compareDocumentPosition(screen.getByLabelText(/drop/i)) &
      Node.DOCUMENT_POSITION_PRECEDING
  ).toBeTruthy();
});
it('can render a drop line below the block', () => {
  render(<DraggableBlock {...props} dropLine="bottom" />);
  expect(
    screen
      .getByText('block')
      .compareDocumentPosition(screen.getByLabelText(/drop/i)) &
      Node.DOCUMENT_POSITION_FOLLOWING
  ).toBeTruthy();
});
/* eslint-enable no-bitwise */

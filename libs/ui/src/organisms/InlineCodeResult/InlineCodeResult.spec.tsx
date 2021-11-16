import { FC } from 'react';
import { render } from '@testing-library/react';
import { Computer, ComputeResponse, Type } from '@decipad/language';

import { ComputerContextProvider } from '../../lib/Contexts/Computer';
import { InlineCodeResult } from './InlineCodeResult';

const defaultProps = {
  statementIndex: 0,
  value: 10,
  type: { type: 'number' } as Type,
};

const wrapper: FC = ({ children }) => (
  <ComputerContextProvider value={{ computer }}>
    {children}
  </ComputerContextProvider>
);

const createSuccessfulComputation = async () => {
  return computer.compute({
    program: [
      {
        id: 'literal-block',
        type: 'unparsed-block',
        source: '10',
      },
      {
        id: 'literal-assign-block',
        type: 'unparsed-block',
        source: 'A = 10',
      },
      {
        id: 'sum-block',
        type: 'unparsed-block',
        source: 'A = 9 + 1',
      },
      {
        id: 'multi-line-block',
        type: 'unparsed-block',
        source: 'A = 9\n +\n 1',
      },
    ],
  }) as unknown as ComputeResponse;
};

let computer: Computer = new Computer();
beforeEach(() => {
  computer = new Computer();
});

it('renders nothing on invalid blocks', async () => {
  const { container } = render(
    <InlineCodeResult blockId="invalid-block" {...defaultProps} />,
    { wrapper }
  );

  expect(container.firstChild).toBeEmptyDOMElement();
});

it('renders nothing on literal value statements', async () => {
  await createSuccessfulComputation();

  const { container } = render(
    <InlineCodeResult blockId="literal-block" {...defaultProps} />,
    { wrapper }
  );

  expect(container.firstChild).toBeEmptyDOMElement();
});

it('renders the result of any other kind of statements', async () => {
  await createSuccessfulComputation();

  const { queryByText } = render(
    <InlineCodeResult blockId="sum-block" {...defaultProps} />,
    { wrapper }
  );

  expect(queryByText('10')).toBeVisible();
});

it('renders multi-line statements result in multiple rows', async () => {
  await createSuccessfulComputation();

  const { queryByText } = render(
    <InlineCodeResult blockId="multi-line-block" {...defaultProps} />,
    { wrapper }
  );

  expect(getComputedStyle(queryByText('10')!)).toHaveProperty(
    'grid-row',
    '1/3'
  );
});

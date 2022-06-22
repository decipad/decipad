import { Result } from '@decipad/language';
import { render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import { runCode } from '../../test-utils';
import { CodeLine } from './CodeLine';

let tabularProps: ComponentProps<typeof CodeLine>;
let typeErrorProps: ComponentProps<typeof CodeLine>;
const syntaxError = { message: 'Syntax Error', url: 'https://foo' };
beforeAll(async () => {
  tabularProps = {
    children: '[1, 2, 3]',
    result: await runCode('[1, 2, 3]'),
  };
  typeErrorProps = {
    children: '1 apple + 1 banana',
    result: {
      value: null,
      type: {
        kind: 'type-error',
        errorCause: {
          errType: 'free-form',
          message: 'some error',
        },
      },
    },
  };
});

it('renders children', () => {
  render(<CodeLine>10</CodeLine>);
  expect(screen.getByText('10')).toBeVisible();
});

describe('displayInline prop', () => {
  it('does not render inline by default', async () => {
    render(<CodeLine result={await runCode('9 + 1')}>9 + 1</CodeLine>);
    expect(screen.queryByText('10')).toBeNull();
  });

  it('renders inline result when true', async () => {
    render(
      <CodeLine displayInline result={await runCode('9 + 1')}>
        9 + 1
      </CodeLine>
    );
    expect(screen.getByText('10')).toBeVisible();
  });

  it('always renders type errors inline', async () => {
    const result: Result.Result = {
      value: null,
      type: {
        kind: 'type-error',
        errorCause: {
          errType: 'free-form',
          message: 'Some error,',
        },
      },
    };
    const { rerender } = render(<CodeLine result={result}>9 +</CodeLine>);

    rerender(
      <CodeLine displayInline result={result}>
        9 +
      </CodeLine>
    );
    expect(screen.getByTitle(/Warning/i).closest('svg')).toBeVisible();
  });
});

describe('when result is tabular', () => {
  it('should render the expanded result', () => {
    render(<CodeLine {...tabularProps} highlight />);
    expect(screen.getByRole('table')).toBeVisible();
  });

  it('should not render the result inline', () => {
    render(<CodeLine {...tabularProps} highlight />);

    const queryInlineResultElement = () =>
      screen.queryByRole(
        (content, element) =>
          content === 'status' && element!.textContent === '1, 2, 3'
      );

    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(queryInlineResultElement()).toBeNull();
    expect(screen.getByRole('table')).toBeVisible();
  });
});

describe('when result is an error', () => {
  it('should render just the inline error', () => {
    render(<CodeLine {...typeErrorProps} />);
    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.queryByTitle(/warning/i)!.closest('svg')).toBeVisible();
  });
});

describe('syntaxError prop', () => {
  it('renders the error inline', () => {
    render(<CodeLine syntaxError={syntaxError}>10</CodeLine>);

    expect(screen.getByTitle(/Warning/i).closest('svg')).toBeVisible();
  });
});

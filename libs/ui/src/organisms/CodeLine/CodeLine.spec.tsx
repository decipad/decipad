import userEvent from '@testing-library/user-event';
import { render } from '@testing-library/react';
import { Result } from '@decipad/language';
import { runCode } from '../../test-utils';

import { CodeLine } from './CodeLine';

it('renders children', () => {
  const { getByText } = render(<CodeLine>10</CodeLine>);
  expect(getByText('10')).toBeVisible();
});

describe('displayInline prop', () => {
  it('does not render inline by default', async () => {
    const { queryByText } = render(
      <CodeLine result={await runCode('9 + 1')}>9 + 1</CodeLine>
    );
    expect(queryByText('10')).toBeNull();
  });

  it('renders inline result when true', async () => {
    const { getByText } = render(
      <CodeLine displayInline result={await runCode('9 + 1')}>
        9 + 1
      </CodeLine>
    );
    expect(getByText('10')).toBeVisible();
  });

  it('always renders type errors inline', async () => {
    const result: Result = {
      value: null,
      type: {
        kind: 'type-error',
        errorCause: {
          errType: 'free-form',
          message: 'Some error,',
        },
      },
    };
    const { getByTitle, rerender } = render(
      <CodeLine result={result}>9 +</CodeLine>
    );
    expect(getByTitle(/info/i).closest('svg')).toBeVisible();

    rerender(
      <CodeLine displayInline result={result}>
        9 +
      </CodeLine>
    );
    expect(getByTitle(/info/i).closest('svg')).toBeVisible();
  });
});

describe('displayExpanded prop', () => {
  it('renders a caret down icon when true', async () => {
    const result = await runCode('[1, 2, 3]');
    const { queryByTitle, rerender } = render(
      <CodeLine result={result}>[1, 2, 3]</CodeLine>
    );
    expect(queryByTitle(/caret down/i)?.closest('svg')).toBeUndefined();

    rerender(
      <CodeLine displayExpanded result={result}>
        [1, 2, 3]
      </CodeLine>
    );
    expect(queryByTitle(/caret down/i)?.closest('svg')).toBeVisible();
  });

  describe('when expand is true', () => {
    it('renders a caret up icon when true', async () => {
      const { queryByTitle } = render(
        <CodeLine displayExpanded expand result={await runCode('[1, 2, 3]')}>
          [1, 2, 3]
        </CodeLine>
      );
      expect(queryByTitle(/caret up/i)?.closest('svg')).toBeVisible();
    });
  });
});

describe('expand prop', () => {
  describe('when displayExpanded is true', () => {
    it('renders the expanded result', async () => {
      const { getByRole } = render(
        <CodeLine displayExpanded expand result={await runCode('[1, 2, 3]')}>
          [1, 2, 3]
        </CodeLine>
      );

      expect(getByRole('table')).toBeVisible();
    });
  });
});

describe('onChangeExpand prop', () => {
  describe('when caret button is clicked', () => {
    it('calls onChangeExpand', async () => {
      const onChangeExpand = jest.fn();
      const result = await runCode('[1, 2, 3]');
      const { getByTitle, rerender } = render(
        <CodeLine
          displayExpanded
          onChangeExpand={onChangeExpand}
          result={result}
        >
          [1, 2, 3]
        </CodeLine>
      );

      userEvent.click(getByTitle(/caret down/i).closest('button')!);

      expect(onChangeExpand).toHaveBeenCalledWith(true);

      rerender(
        <CodeLine
          displayExpanded
          expand
          onChangeExpand={onChangeExpand}
          result={result}
        >
          [1, 2, 3]
        </CodeLine>
      );

      userEvent.click(getByTitle(/caret up/i).closest('button')!);

      expect(onChangeExpand).toHaveBeenCalledWith(false);
    });
  });
});

describe('syntaxError prop', () => {
  it('renders the error inline', () => {
    const { getByTitle } = render(
      <CodeLine syntaxError={{ message: 'Syntax Error', url: 'https://foo' }}>
        10
      </CodeLine>
    );

    expect(getByTitle(/info/i).closest('svg')).toBeVisible();
  });
});

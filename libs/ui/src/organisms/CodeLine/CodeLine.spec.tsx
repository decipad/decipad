import userEvent from '@testing-library/user-event';
import { render } from '@testing-library/react';
import { Result } from '@decipad/language';
import { ComponentProps } from 'react';
import { runCode } from '../../test-utils';

import { CodeLine } from './CodeLine';

let tabularProps: ComponentProps<typeof CodeLine>;
let nonTabularProps: ComponentProps<typeof CodeLine>;
let typeErrorProps: ComponentProps<typeof CodeLine>;
const syntaxError = { message: 'Syntax Error', url: 'https://foo' };
beforeAll(async () => {
  tabularProps = {
    children: '[1, 2, 3]',
    result: await runCode('[1, 2, 3]'),
  };
  nonTabularProps = {
    children: '9 + 1',
    result: await runCode('9 + 1'),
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

describe('expanding results', () => {
  describe('when result is tabular', () => {
    it('should render a caret down button', () => {
      const { getByTitle } = render(<CodeLine {...tabularProps} />);
      expect(getByTitle(/caret down/i).closest('button')).toBeVisible();
    });

    it('should expand/collapse results when the caret button is clicked', () => {
      const { getByTitle, queryByRole, queryByTitle } = render(
        <CodeLine {...tabularProps} />
      );

      userEvent.click(getByTitle(/caret down/i).closest('button')!);

      expect(queryByRole('table')).toBeVisible();
      expect(queryByTitle(/caret down/i)).toBeNull();
      expect(queryByTitle(/caret up/i)?.closest('button')).toBeVisible();

      userEvent.click(getByTitle(/caret up/i).closest('button')!);

      expect(queryByRole('table')).toBeNull();
      expect(queryByTitle(/caret up/i)).toBeNull();
      expect(queryByTitle(/caret down/i)?.closest('button')).toBeVisible();
    });
  });

  describe('when result is non-tabular', () => {
    it('should not render a caret down button', () => {
      const { queryByTitle } = render(<CodeLine {...nonTabularProps} />);
      expect(queryByTitle(/caret down/i)?.closest('button')).toBeUndefined();
    });

    it('should collapse expanded result if it is no longer the last line', () => {
      const { getByTitle, queryByRole, rerender } = render(
        <CodeLine {...nonTabularProps} isLastLine />
      );

      const queryNonTabularExpandedResult = () =>
        queryByRole(
          (content, element) =>
            content === 'status' &&
            element?.textContent === nonTabularProps.result?.value?.toString()
        );

      // Close and open again so the component controls the expand state.
      userEvent.click(getByTitle(/caret up/i).closest('button')!);
      userEvent.click(getByTitle(/caret down/i).closest('button')!);

      expect(queryNonTabularExpandedResult()).toBeVisible();

      rerender(<CodeLine {...nonTabularProps} />);

      expect(queryNonTabularExpandedResult()).toBeNull();
    });
  });

  describe('when isLastLine prop is true', () => {
    describe.each([
      ['tabular', () => tabularProps],
      ['non-tabular', () => nonTabularProps],
    ] as const)('when result is %s', (_, getProps) => {
      it('should expand result by default', async () => {
        const { getByRole, getByTitle } = render(
          <CodeLine {...getProps()} isLastLine />
        );

        // <output> tag has "status" role
        expect(getByRole('status')).toBeVisible();
        expect(getByTitle(/caret up/i).closest('button')).toBeVisible();
      });

      it('should allow to collapse result', async () => {
        const { getByTitle, queryByRole } = render(
          <CodeLine {...getProps()} isLastLine />
        );
        userEvent.click(getByTitle(/caret up/i).closest('button')!);

        expect(queryByRole('status')).toBeNull();
        expect(getByTitle(/caret down/i)?.closest('button')).toBeVisible();
      });
    });

    describe('when result is an error', () => {
      it('should render just the inline error', () => {
        const { getAllByRole, queryByTitle } = render(
          <CodeLine {...typeErrorProps} isLastLine />
        );
        expect(getAllByRole('status')).toHaveLength(1);
        expect(queryByTitle(/info/i)?.closest('svg')).toBeVisible();
        expect(queryByTitle(/caret up/i)).toBeNull();
      });
    });

    describe('when there is no result', () => {
      it('should not render a caret up button', () => {
        const { queryByTitle } = render(<CodeLine isLastLine>{null}</CodeLine>);
        expect(queryByTitle(/caret up/i)).toBeNull();
      });
    });
  });

  describe('when result is expanded', () => {
    it('should hide inline result', () => {
      const { getByTitle, queryByRole } = render(
        <CodeLine {...tabularProps} displayInline />
      );

      const queryInlineResultElement = () =>
        queryByRole(
          (content, element) =>
            content === 'status' && element?.textContent === '1, 2, 3'
        );

      expect(queryInlineResultElement()).toBeVisible();
      expect(queryByRole('table')).toBeNull();

      userEvent.click(getByTitle(/caret down/i).closest('button')!);

      expect(queryInlineResultElement()).toBeNull();
      expect(queryByRole('table')).toBeVisible();
    });
  });
});

describe('syntaxError prop', () => {
  it('renders the error inline', () => {
    const { getByTitle } = render(
      <CodeLine syntaxError={syntaxError}>10</CodeLine>
    );

    expect(getByTitle(/info/i).closest('svg')).toBeVisible();
  });

  it('does not render an inline result', () => {
    const { queryByRole } = render(
      <CodeLine {...nonTabularProps} syntaxError={syntaxError} displayInline />
    );

    expect(
      queryByRole(
        (content, element) =>
          content === 'status' &&
          element?.textContent === nonTabularProps.result?.value?.toString()
      )
    ).toBeNull();
  });

  describe('when result is tabular', () => {
    it('does not show a caret down button', () => {
      const { queryByTitle } = render(
        <CodeLine syntaxError={syntaxError}>10</CodeLine>
      );

      expect(queryByTitle(/caret down/i)?.closest('button')).toBeUndefined();
    });
  });
});

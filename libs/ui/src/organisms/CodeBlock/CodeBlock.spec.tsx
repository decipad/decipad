import { FC } from 'react';
import { render } from '@testing-library/react';
import {
  parseOneBlock,
  runCode,
  IdentifiedResult,
  InBlockResult,
} from '@decipad/language';
import {
  ResultsContextProvider,
  makeResultsContextValue,
} from '../../lib/Contexts/Results';
import { CodeBlock } from './CodeBlock';

const getResultWrapperFor = async (
  blockId: string,
  code: string
): Promise<FC> => {
  const { value, type: valueType } = await runCode(code);
  return ({ children }) => (
    <ResultsContextProvider
      value={{
        ...makeResultsContextValue(),
        blockResults: {
          [blockId]: {
            results: [
              { statementIndex: 0, value, valueType },
            ] as InBlockResult[],
          } as IdentifiedResult,
        },
      }}
    >
      {children}
    </ResultsContextProvider>
  );
};

it('renders children', async () => {
  const { getByText } = render(
    <CodeBlock blockId="some-block">
      <span>Code</span>
    </CodeBlock>
  );

  expect(getByText('Code')).toBeVisible();
});

it('renders both inline and block result', async () => {
  const blockId = 'some-block';
  const code = '9 + 1';
  const { getAllByText } = render(
    <CodeBlock
      blockId={blockId}
      getStatement={() => parseOneBlock(code).args[0]}
    >
      <span>Code</span>
    </CodeBlock>,
    { wrapper: await getResultWrapperFor(blockId, code) }
  );

  expect(getAllByText('10')).toHaveLength(2);
});

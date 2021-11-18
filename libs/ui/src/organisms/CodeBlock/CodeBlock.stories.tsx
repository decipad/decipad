import { Meta, Story } from '@storybook/react';
import { AST, Type } from '@decipad/language';

import { withResults } from '../../storybook-utils/results';
import { CodeLine } from '../../atoms';
import { CodeBlock } from './CodeBlock';

function getStatement(): AST.Statement {
  return {
    type: 'column',
  } as AST.Statement;
}

export default {
  title: 'Organisms / Editor / Code Block',
  component: CodeBlock,
  decorators: [
    withResults({
      'block-one': {
        blockId: 'block-one',
        isSyntaxError: false,
        results: [
          {
            blockId: 'block-one',
            statementIndex: 0,
            value: ['Lorem', 'Ipsum', 'Dolor', 'Sit', 'Amet'],
            valueType: {
              cellType: {
                type: 'string',
              } as Type,
              columnSize: 5,
            } as Type,
          },
        ],
      },
    }),
  ],
} as Meta;

export const Normal: Story = (props) => (
  <CodeBlock {...props} blockId="block-one" getStatement={getStatement}>
    <CodeLine>["Lorem", "Ipsum", "Dolor", "Sit", "Amet"]</CodeLine>
  </CodeBlock>
);

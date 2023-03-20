import { getExprRef } from '@decipad/computer';
import { nanoid } from 'nanoid';

const profitId = nanoid();
const taxId = nanoid();

export default {
  children: [
    {
      children: [
        {
          text: 'Welcome to Decipad!',
        },
      ],
      type: 'h1',
      id: '5ZAKkX2AIKRbpz09IdghY',
    },
    {
      children: [
        {
          text: 'Want to start with an empty notebook instead? ',
        },
        {
          text: 'Click here to erase all blocks.',
          underline: true,
        },
      ],
      id: 'iySDfXds48onXrvss2sdA',
      type: 'callout',
      color: 'Catskill',
      icon: 'Sparkles',
    },
    {
      children: [
        {
          text: 'Customize inputs, rename numbers, and play with widgets to make your own story! Watch a ',
        },
        {
          children: [
            {
              text: 'Video (3 min)',
            },
          ],
          type: 'a',
          url: 'https://www.loom.com/share/7d796cd2c42a4230ac7e5bbf225f40f0',
          id: '-QIaihi5_NW3Q9jxMppYp',
        },
        {
          text: ' on how to get started!',
        },
      ],
      id: 'HT8NQiwhwr4AjQNGIMrJ6',
      type: 'p',
    },
    {
      children: [
        {
          text: 'Define your inputs:',
        },
      ],
      type: 'h3',
      id: '2Tg5J8JKrnfIDNOi_Ijls',
    },
    {
      children: [
        {
          children: [
            {
              text: 'Amount',
            },
          ],
          type: 'structured_varname',
          id: 'DCykWAshhCi5OWpZEIini',
        },
        {
          children: [
            {
              text: '10',
            },
          ],
          type: 'code_line_v2_code',
          id: 'Lry2B6mYdTvnp7teoKJLS',
        },
      ],
      id: 'omIaWA334TMJEBQO40n_L',
      type: 'code_line_v2',
    },
    {
      children: [
        {
          children: [
            {
              text: 'Price',
            },
          ],
          type: 'structured_varname',
          id: 'UauArSi_GDhuQ15D1sP_B',
        },
        {
          children: [
            {
              text: '5$',
            },
          ],
          type: 'code_line_v2_code',
          id: 'CGCIlotxm0Zulxi73x2JK',
        },
      ],
      id: '9hrcT2k50CLhjHskb216q',
      type: 'code_line_v2',
    },
    {
      children: [
        {
          children: [
            {
              text: 'Tax',
            },
          ],
          type: 'structured_varname',
          id: '6-9wNRGoScXODz5prY-S_',
        },
        {
          children: [
            {
              text: '20%',
            },
          ],
          type: 'code_line_v2_code',
          id: 'QDeBSIqve8ye8h5Q4ESnD',
        },
      ],
      id: '_tafEp_qXU80ovvuKgDtr',
      type: 'code_line_v2',
    },
    {
      children: [
        {
          text: 'Add widgets that readers can interact with:',
        },
      ],
      id: 'dvtE1AXTbVcyFyfbPGvyg',
      type: 'h3',
    },
    {
      children: [
        {
          children: [
            {
              text: 'Days',
            },
          ],
          id: 'wiTmV1jSBFXBudqPD3CLn',
          type: 'caption',
          icon: 'People',
        },
        {
          children: [
            {
              text: '26',
            },
          ],
          id: '6MbWEtyr4ZjwEfQOnF8S6',
          type: 'exp',
        },
        {
          children: [
            {
              text: '',
            },
          ],
          id: 'glqt-gKkLJ3q5i-Que7aH',
          type: 'slider',
          max: '30',
          min: '1',
          step: '1',
          value: '26',
        },
      ],
      id: 'nHLoeAb9CPIPk88Q0j5ej',
      type: 'def',
      variant: 'slider',
    },
    {
      children: [
        {
          text: 'Use formulas to connect your data: ',
        },
      ],
      id: 'jQqVO3Z6q7rbYsqkmfuc6',
      type: 'h3',
    },
    {
      children: [
        {
          children: [
            {
              text: 'ProfitPerDay',
            },
          ],
          type: 'structured_varname',
          id: 'FEPw9GlmlbIShUk416sQp',
        },
        {
          children: [
            {
              text: '',
            },
            {
              children: [
                {
                  text: '',
                },
              ],
              id: 'G7pyH_Ho4UQ8j61zIDYSO',
              type: 'smart-ref',
              blockId: 'omIaWA334TMJEBQO40n_L',
              lastSeenVariableName: 'Amount',
            },
            {
              text: ' * ',
            },
            {
              children: [
                {
                  text: '',
                },
              ],
              id: 'aaAduP-sMsymkr1GDlvmQ',
              type: 'smart-ref',
              blockId: '9hrcT2k50CLhjHskb216q',
              lastSeenVariableName: 'Price',
            },
            {
              text: '',
            },
          ],
          type: 'code_line_v2_code',
          id: 'P7sSl8EVkmcy5W_mYBCGR',
        },
      ],
      id: 'jfVtZs_dNc0jRwmCWOREk',
      type: 'code_line_v2',
    },
    {
      children: [
        {
          children: [
            {
              text: 'TotalProfit',
            },
          ],
          type: 'structured_varname',
          id: 'izpcpwIHE3ASHGBV4FLyA',
        },
        {
          children: [
            {
              text: '',
            },
            {
              children: [
                {
                  text: '',
                },
              ],
              id: '1CuNVZx3jh2vzb8SnG4WJ',
              type: 'smart-ref',
              blockId: 'jfVtZs_dNc0jRwmCWOREk',
              lastSeenVariableName: 'ProfitPerDay',
            },
            {
              text: ' * ',
            },
            {
              children: [
                {
                  text: '',
                },
              ],
              id: 'H53_gu3c6KqkAdBzzTiMK',
              type: 'smart-ref',
              blockId: 'nHLoeAb9CPIPk88Q0j5ej',
              lastSeenVariableName: 'Days',
            },
            {
              text: ' ',
            },
          ],
          type: 'code_line_v2_code',
          id: 'goGXiC-fNUKMlwdcpu_mM',
        },
      ],
      id: profitId,
      type: 'code_line_v2',
    },
    {
      children: [
        {
          children: [
            {
              text: 'TotalTax',
            },
          ],
          type: 'structured_varname',
          id: '8TdTPbuUddsRLvf1zBAvc',
        },
        {
          children: [
            {
              text: '',
            },
            {
              children: [
                {
                  text: '',
                },
              ],
              id: 'deY4wyPnKFRYG1_afN-dF',
              type: 'smart-ref',
              blockId: profitId,
              lastSeenVariableName: 'TotalProfit',
            },
            {
              text: ' * ',
            },
            {
              children: [
                {
                  text: '',
                },
              ],
              id: 'GDcfdYwSPA_lAs-BZ69Am',
              type: 'smart-ref',
              blockId: '_tafEp_qXU80ovvuKgDtr',
              lastSeenVariableName: 'Tax',
            },
            {
              text: ' ',
            },
          ],
          type: 'code_line_v2_code',
          id: '3aCg9WsyG5yntn2eElgjb',
        },
      ],
      id: taxId,
      type: 'code_line_v2',
    },
    {
      children: [
        {
          text: 'Write a dynamic conclusion. Just drag numbers in text!',
        },
      ],
      type: 'h3',
      id: 'UWIXJYgEeuCXsnC8k6wNY',
    },
    {
      children: [
        {
          text: 'Total profit of cupcake sales is ',
        },
        {
          text: getExprRef(profitId),
          magicnumberz: true,
        },
        {
          text: ' from which ',
        },
        {
          text: getExprRef(taxId),
          magicnumberz: true,
        },
        {
          text: ' are going into taxes.',
        },
      ],
      type: 'p',
      id: 'ghac3cy59iREYPgfyPgLM',
    },
    {
      children: [
        {
          text: '',
        },
      ],
      type: 'p',
      id: 'Y7qXWqkGjAKP9mVBk-ePt',
    },
  ],
};

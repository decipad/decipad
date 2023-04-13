import { MyValue, MyValueEmbed } from '@decipad/editor-types';
import { N } from '@decipad/number';
import { nanoid } from 'nanoid';

export const emptyNotebook = (): MyValue => [
  {
    type: 'h1',
    id: nanoid(),
    children: [
      {
        text: '',
      },
    ],
  },
  {
    type: 'p',
    id: nanoid(),
    children: [
      {
        text: '',
      },
    ],
  },
];

export const introNotebookEmbed = (): MyValueEmbed => [
  {
    children: [
      {
        children: [
          {
            text: 'You',
          },
        ],
        type: 'structured_varname',
        id: 'nZGvXHI-y_6lq2t07ucpL',
      },
      {
        children: [
          {
            text: '55 kg',
          },
        ],
        type: 'code_line_v2_code',
        id: 'gCLhbeLz1D3NFTDssY32K',
      },
    ],
    id: 'ZlzSp9d-mGiwKLkHts6JC',
    type: 'code_line_v2',
  },
  {
    children: [
      {
        children: [
          {
            text: 'Feather',
          },
        ],
        type: 'structured_varname',
        id: 'Atov45Y5upXF9C5kMnLqo',
      },
      {
        children: [
          {
            text: '0.008 g',
          },
        ],
        type: 'code_line_v2_code',
        id: 'og8SgYVTlFHkk58vKMvVA',
      },
    ],
    id: '5wZ334YVRsUYLL3t_YCED',
    type: 'code_line_v2',
  },
  {
    children: [
      {
        children: [
          {
            text: '🪶',
          },
        ],
        type: 'structured_varname',
        id: 'vs6iYW7QRuMk6lbvblXKC',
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
            id: '3qDsCun-_eDbSQd4_MQzC',
            type: 'smart-ref',
            blockId: 'ZlzSp9d-mGiwKLkHts6JC',
            columnId: null,
            lastSeenVariableName: 'You',
          },
          {
            text: ' in Feather',
          },
        ],
        type: 'code_line_v2_code',
        id: 'RNpAuhtCaqDS_CKErayN7',
      },
    ],
    id: 'wjYnPMEJd_0UTm4sm4rJ3',
    type: 'code_line_v2',
  },
];

export const introNotebookEmbedSecond = (): MyValueEmbed => [
  {
    children: [
      {
        children: [
          {
            children: [
              {
                text: 'Budget',
              },
            ],
            id: 'Zqq3qBsIiO6ErAsCQ3hxz',
            type: 'table-var-name',
          },
        ],
        id: 'n3qzv9Ar7fbCAM7GVYbYM',
        type: 'table-caption',
      },
      {
        children: [
          {
            children: [
              {
                text: 'Expense',
              },
            ],
            id: 'hus1I_gXMiLB4aPVnOI4V',
            type: 'th',
            cellType: {
              kind: 'anything',
            },
          },
          {
            children: [
              {
                text: 'Allocation',
              },
            ],
            id: '9WEPIF2H5_4rXsYZoid5r',
            type: 'th',
            cellType: {
              kind: 'anything',
            },
          },
        ],
        id: 'PiO6Jdm-agyP0DbFqGnES',
        type: 'tr',
      },
      {
        children: [
          {
            children: [
              {
                text: 'Rent',
              },
            ],
            id: 'YwpH1NXAUNTxyeC_O5sAv',
            type: 'td',
          },
          {
            children: [
              {
                text: '30%',
              },
            ],
            id: 'o-NBiLO40zIAi_ohCDjaW',
            type: 'td',
          },
        ],
        id: '0LJph3YdKQbQ8FKJp-53n',
        type: 'tr',
      },
      {
        children: [
          {
            children: [
              {
                text: 'Food',
              },
            ],
            id: 'MPmEIX5fDarRNdAL2uPxa',
            type: 'td',
          },
          {
            children: [
              {
                text: '20%',
              },
            ],
            id: 'QQ_gyLgQmwzh9OBstz_Q-',
            type: 'td',
          },
        ],
        id: '3januqUS7YaCK5RRTCAD8',
        type: 'tr',
      },
      {
        children: [
          {
            children: [
              {
                text: 'Fun',
              },
            ],
            id: 'R25ts8BD2-USbLhGfsZ0Y',
            type: 'td',
          },
          {
            children: [
              {
                text: '10%',
              },
            ],
            id: 'usoEhWRFgvT8WN-DjbrK-',
            type: 'td',
          },
        ],
        id: 'uEBptabDkSf-7mEwIOhrm',
        type: 'tr',
      },
      {
        children: [
          {
            children: [
              {
                text: 'Savings',
              },
            ],
            id: 'o0ngtKgTFEBOBDnY7k2_P',
            type: 'td',
          },
          {
            children: [
              {
                text: '10%',
              },
            ],
            id: '6ZcFXTCoMlih7K5XV4NFJ',
            type: 'td',
          },
        ],
        id: 'ZUVNgLa9XndDoldXpJrIW',
        type: 'tr',
      },
    ],
    id: 'Pbnpu14A3Rxhxz4GdHTea',
    type: 'table',
    version: 2,
    isHidden: true,
  },
  {
    children: [
      {
        text: '',
      },
    ],
    id: '9iszXQfjTP_NKOlren2DQ',
    type: 'plot',
    title: 'Budget',
    sourceVarName: 'exprRef_Pbnpu14A3Rxhxz4GdHTea',
    xColumnName: 'Expense',
    yColumnName: 'Allocation',
    markType: 'arc',
    thetaColumnName: 'Allocation',
    sizeColumnName: '',
    colorColumnName: 'Expense',
    y2ColumnName: '',
    colorScheme: 'monochrome_purple',
  },
  {
    children: [
      {
        text: '',
      },
    ],
    type: 'p',
    id: '2OGAduKZpT4qTAbpZhKDH',
  },
];

export const introNotebook = (): MyValue => [
  {
    children: [
      {
        text: '🦄 Make sense of numbers today',
      },
    ],
    type: 'h1',
    id: nanoid(),
  },
  {
    children: [
      {
        text: '🎸 Play first, read later',
      },
    ],
    type: 'h2',
    id: nanoid(),
  },
  {
    children: [
      {
        children: [
          {
            text: 'You = 55 kg',
          },
        ],
        type: 'code_line',
        id: nanoid(),
      },
      {
        children: [
          {
            text: 'Feather = 0.008 g',
          },
        ],
        type: 'code_line',
        id: nanoid(),
      },
      {
        children: [
          {
            text: 'You in Feather',
          },
        ],
        type: 'code_line',
        id: nanoid(),
      },
    ],
    type: 'code_block',
    id: nanoid(),
  },
  {
    children: [
      {
        text: '🤔 What is Decipad',
      },
    ],
    type: 'h2',
    id: nanoid(),
  },
  {
    type: 'p',
    id: nanoid(),
    children: [
      {
        text: 'From crypto to cashflows, everyone should be able to explore cool and interesting things with data. Decipad is an interactive notebook to gather information, build models in minutes and bring data-driven ideas to life.',
      },
    ],
  },
  {
    children: [
      {
        text: 'Decipad is an interactive document to gather information, build models in minutes and bring data-driven ideas to life.',
      },
    ],
    type: 'blockquote',
    id: nanoid(),
  },
  {
    children: [
      {
        text: 'Just start writing. No coding skills required.',
      },
    ],
    type: 'p',
    id: nanoid(),
  },
  {
    children: [
      {
        text: '🤩 What can I do with it?',
      },
    ],
    type: 'h3',
    id: nanoid(),
  },
  {
    children: [
      {
        children: [
          {
            children: [
              {
                text: 'Narrative to numbers, instantly',
                bold: true,
              },
              {
                text: ': Supercharge your thoughts with live data, calculations and visuals; make all your documents interactive.',
              },
            ],
            type: 'lic',
            id: nanoid(),
          },
        ],
        type: 'li',
        id: nanoid(),
      },
      {
        children: [
          {
            children: [
              {
                text: 'Easy to use, fast to model',
                bold: true,
              },
              {
                text: ': ',
              },
              {
                text: 'SUMIF',
                code: true,
              },
              {
                text: ', ',
              },
              {
                text: 'B1 + B2',
                code: true,
              },
              {
                text: ', ',
              },
              {
                text: 'VLOOKUP',
                code: true,
              },
              {
                text: '? Use human language to build models easily and quickly, that anyone can understand.',
              },
            ],
            type: 'lic',
            id: nanoid(),
          },
        ],
        type: 'li',
        id: nanoid(),
      },
      {
        children: [
          {
            children: [
              {
                text: 'Share your work, create collectively',
                bold: true,
              },
              {
                text: ': Think bigger. Reuse and build upon concepts created by analysts, programmers, colleagues and creators.',
              },
            ],
            type: 'lic',
            id: nanoid(),
          },
        ],
        type: 'li',
        id: nanoid(),
      },
      {
        children: [
          {
            children: [
              {
                text: 'Unlimited potential, any skill set',
                bold: true,
              },
              {
                text: ': Transition seamlessly between nifty low-code elements and our natural, yet powerful language.',
              },
            ],
            type: 'lic',
            id: nanoid(),
          },
        ],
        type: 'li',
        id: nanoid(),
      },
    ],
    type: 'ol',
    id: nanoid(),
  },
  {
    children: [
      {
        text: '👏Want to make better decisions?',
      },
    ],
    type: 'h2',
    id: nanoid(),
  },
  {
    children: [
      {
        text: "Let's go! ",
      },
    ],
    type: 'p',
    id: nanoid(),
  },
  {
    children: [
      {
        text: 'ℹ️ Decipad can be a bit intimidating at first. We are still working on making it easier for people to use. In the meantime, join us on Discord and we will be delighted to hear from you.',
      },
    ],
    type: 'blockquote',
    id: nanoid(),
  },
  {
    children: [
      {
        children: [
          {
            children: [
              {
                text: '🌍 ',
              },
              {
                children: [
                  {
                    text: 'Discord',
                  },
                ],
                type: 'a',
                id: nanoid(),
                url: 'https://discord.gg/CUtKEd3rBn',
              },
              {
                text: '',
              },
            ],
            type: 'lic',
            id: nanoid(),
          },
        ],
        type: 'li',
        id: nanoid(),
      },
    ],
    type: 'ul',
    id: nanoid(),
  },
  {
    children: [
      {
        text: "Let's learn to improve your runs with Decipad.",
      },
    ],
    type: 'p',
    id: nanoid(),
  },
  {
    children: [
      {
        children: [
          {
            text: 'RunningGoal = 3 miles/day',
          },
        ],
        type: 'code_line',
        id: nanoid(),
      },
      {
        children: [
          {
            text: 'TargetFrequency = 5 days/week',
          },
        ],
        type: 'code_line',
        id: nanoid(),
      },
      {
        children: [
          {
            text: 'TargetDistance = RunningGoal * TargetFrequency',
          },
        ],
        type: 'code_line',
        id: nanoid(),
      },
    ],
    type: 'code_block',
    id: nanoid(),
  },
  {
    children: [
      {
        text: 'Or if you are outside the united states:',
      },
    ],
    type: 'p',
    id: nanoid(),
  },
  {
    children: [
      {
        children: [
          {
            text: 'round(RunningGoal in km/day)',
          },
        ],
        type: 'code_line',
        id: nanoid(),
      },
    ],
    type: 'code_block',
    id: nanoid(),
  },
  {
    children: [
      {
        text: 'And for those 🌧 rainy days you have to stick to an indoor track:',
      },
    ],
    type: 'p',
    id: nanoid(),
  },
  {
    children: [
      {
        children: [
          {
            text: 'UsualRun = 3.2 miles',
          },
        ],
        type: 'code_line',
        id: nanoid(),
      },
      {
        children: [
          {
            text: 'IndoorTrack = 400 m',
          },
        ],
        type: 'code_line',
        id: nanoid(),
      },
      {
        children: [
          {
            text: 'round(UsualRun in IndoorTrack)',
          },
        ],
        type: 'code_line',
        id: nanoid(),
      },
    ],
    type: 'code_block',
    id: nanoid(),
  },
  {
    children: [
      {
        text: "Now let's list your top three favourite routes:",
      },
    ],
    type: 'p',
    id: nanoid(),
  },
  {
    children: [
      {
        text: '',
      },
    ],
    type: 'table-input',
    id: nanoid(),
    tableData: {
      variableName: 'Routes',
      columns: [
        {
          columnName: 'Name',
          cells: ['🏝 Sandy Beach', '🏰 Buckingham Palace', '🏞 Yosemite'],
          cellType: {
            kind: 'string',
          },
        },
        {
          columnName: 'Distance',
          cellType: {
            kind: 'number',
            unit: [
              {
                unit: 'miles',
                exp: N(1),
                multiplier: N(1),
                known: true,
              },
            ],
          },
          cells: ['3.2', '5', '12'],
        },
      ],
    },
  },
  {
    children: [
      {
        text: "Some training books say you should aim to improve your runs no more than 10% week on week. Let's set the baseline speed you currently run at:",
      },
    ],
    type: 'p',
    id: nanoid(),
  },
  {
    children: [
      {
        children: [
          {
            text: 'Baseline = 5 miles/hour',
          },
        ],
        id: nanoid(),
        type: 'code_line',
      },
      {
        children: [
          {
            text: 'Improvement = 5%',
          },
        ],
        id: nanoid(),
        type: 'code_line',
      },
    ],
    type: 'code_block',
    id: nanoid(),
  },
  {
    children: [
      {
        text: 'So you should aim for the following times:',
      },
    ],
    type: 'p',
    id: nanoid(),
  },
  {
    children: [
      {
        children: [
          {
            text: 'YourTrainingPlan = {\n  Period = [date(2022-03) .. date(2022-06) by month]\n  TargetSpeed = round(grow(Baseline, Improvement, YourTrainingPlan.Period), 2)\n  TargetTime = round(Routes.Distance / TargetSpeed in minutes)\n}',
          },
        ],
        type: 'code_line',
        id: nanoid(),
      },
    ],
    type: 'code_block',
    id: nanoid(),
  },
  {
    children: [
      {
        text: "Don't forget to keep having fun in your runs, and above all welcome to Decipad 🤗",
      },
    ],
    type: 'p',
    id: nanoid(),
  },
];

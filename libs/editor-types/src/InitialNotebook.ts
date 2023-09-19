import { nanoid } from 'nanoid';

export const title = 'Welcome to Decipad!';

export default [
  {
    children: [{ text: title }],
    type: 'h1',
    id: nanoid(),
  },
  {
    children: [
      {
        children: [
          {
            text: 'MySecondTab',
          },
        ],
        type: 'structured_varname',
        id: nanoid(),
      },
      {
        children: [
          {
            text: '123123',
          },
        ],
        type: 'code_line_v2_code',
        id: nanoid(),
      },
    ],
    id: nanoid(),
    type: 'code_line_v2',
  },
];

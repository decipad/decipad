import { beforeEach } from 'vitest';
import { expect, describe, it } from 'vitest';
import { it, expect, beforeEach, vi } from 'vitest';
import { getComputer } from '@decipad/computer';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_CODE_LINE_V2,
  ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_PARAGRAPH,
  ELEMENT_STRUCTURED_VARNAME,
} from '@decipad/editor-types';
import type { Computer } from '@decipad/computer-interfaces';
import { clone } from '.';

vi.mock('nanoid', () => ({ nanoid: () => 'mock-nanoid' }));

let computer: Computer;
beforeEach(() => {
  computer = getComputer();
});

it('clones and uses a new nanoid', async () => {
  expect(
    await clone(computer, {
      type: ELEMENT_PARAGRAPH,
      id: 'old-id',
      children: [{ text: 'hello' }],
    })
  ).toMatchInlineSnapshot(`
    {
      "children": [
        {
          "text": "hello",
        },
      ],
      "id": "mock-nanoid",
      "type": "p",
    }
  `);
});

it('clones while using a different varname', async () => {
  expect(
    await clone(computer, {
      type: ELEMENT_CODE_LINE,
      id: 'old-id',
      children: [{ text: 'hello = "world"' }],
    })
  ).toMatchInlineSnapshot(`
    {
      "children": [
        {
          "text": "helloCopy = "world"",
        },
      ],
      "id": "mock-nanoid",
      "type": "code_line",
    }
  `);
});

it('clones while using a different varname (2)', async () => {
  expect(
    await clone(computer, {
      type: ELEMENT_CODE_LINE_V2,
      id: 'old-id',
      children: [
        {
          type: ELEMENT_STRUCTURED_VARNAME,
          id: 'var-id',
          children: [{ text: 'hello' }],
        },
        {
          type: ELEMENT_CODE_LINE_V2_CODE,
          id: 'code-id',
          children: [{ text: '"world"' }],
        },
      ],
    })
  ).toMatchInlineSnapshot(`
    {
      "children": [
        {
          "children": [
            {
              "text": "helloCopy",
            },
          ],
          "id": "mock-nanoid",
          "type": "structured_varname",
        },
        {
          "children": [
            {
              "text": ""world"",
            },
          ],
          "id": "mock-nanoid",
          "type": "code_line_v2_code",
        },
      ],
      "id": "mock-nanoid",
      "type": "code_line_v2",
    }
  `);
});

//
//
//

it('only changes ID field', async () => {
  expect(
    await clone(computer, {
      type: ELEMENT_CODE_LINE_V2,
      id: 'old-id',
      children: [
        {
          type: ELEMENT_STRUCTURED_VARNAME,
          id: 'var-id',
          children: [{ text: 'var-id' }],
        },
        {
          type: ELEMENT_CODE_LINE_V2_CODE,
          id: 'code-id',
          children: [{ text: '"world"' }],
        },
      ],
    })
  ).toMatchObject({
    children: [
      {
        children: [
          {
            text: 'var-idCopy',
          },
        ],
        id: 'mock-nanoid',
        type: 'structured_varname',
      },
      {
        children: [
          {
            text: '"world"',
          },
        ],
        id: 'mock-nanoid',
        type: 'code_line_v2_code',
      },
    ],
    id: 'mock-nanoid',
    type: 'code_line_v2',
  });
});

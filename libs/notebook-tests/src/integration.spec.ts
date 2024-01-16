import { plugins } from '@decipad/editor-config';
import { getRemoteComputer } from '@decipad/remote-computer';
import {
  type RootEditorController,
  EditorController,
} from '@decipad/notebook-tabs';
import { loadNotebook } from './load';
import { emailBreakdownNotebook } from './__fixtures__/01-email-breakdown';

describe('normalization regression bugs', () => {
  let editor: RootEditorController;
  beforeEach(() => {
    const computer = getRemoteComputer();
    editor = new EditorController('id', plugins({ computer, readOnly: false }));
  });

  it('should not crash', () => {
    loadNotebook(editor, emailBreakdownNotebook);

    expect(editor.children).toMatchInlineSnapshot(`
      [
        {
          "children": [
            {
              "text": "Business vs personal email breakdown ",
            },
          ],
          "id": "4gz8KCs9PdHcBqRp3YR9O",
          "type": "title",
        },
        {
          "children": [
            {
              "children": [
                {
                  "text": "",
                },
              ],
              "id": "4gz8KCs9PdHcBqRp3YR9O",
              "type": "title",
            },
            {
              "children": [
                {
                  "children": [
                    {
                      "text": "PersonalEmailUser",
                    },
                  ],
                  "id": "-BMorLIT2R0WzBUA5khUK",
                  "type": "structured_varname",
                },
                {
                  "children": [
                    {
                      "text": "100",
                    },
                  ],
                  "id": "HBhAVrehehs_pol0ZwQMv",
                  "type": "code_line_v2_code",
                },
              ],
              "id": "A9hxc5e807LvEfreGaz0i",
              "type": "code_line_v2",
            },
            {
              "children": [
                {
                  "children": [
                    {
                      "text": "BusinessEmailUser",
                    },
                  ],
                  "id": "8FO0ocVTwH_MBJQi3C-j2",
                  "type": "structured_varname",
                },
                {
                  "children": [
                    {
                      "text": "100",
                    },
                  ],
                  "id": "v8P14Gw1Al6cIndiPzfUa",
                  "type": "code_line_v2_code",
                },
              ],
              "id": "u0WIjBr0MaKLjYerUcbxy",
              "type": "code_line_v2",
            },
            {
              "children": [
                {
                  "children": [
                    {
                      "text": "PersonalEmailUserWeekly",
                    },
                  ],
                  "id": "PSWQM_9IzLFE_bRD7xkaH",
                  "type": "structured_varname",
                },
                {
                  "children": [
                    {
                      "text": "100",
                    },
                  ],
                  "id": "ghYVbSUqOe_K9CQ9SkMbV",
                  "type": "code_line_v2_code",
                },
              ],
              "id": "7ZTGwmds5--_G8fbYEYZr",
              "type": "code_line_v2",
            },
            {
              "children": [
                {
                  "children": [
                    {
                      "text": "PersonalEmailUserMonthly",
                    },
                  ],
                  "id": "pHEVA5xNGlpxyQp56rvHI",
                  "type": "structured_varname",
                },
                {
                  "children": [
                    {
                      "text": "",
                    },
                  ],
                  "id": "oSkGVOMqwGjNHXC43afLe",
                  "type": "code_line_v2_code",
                },
              ],
              "id": "NnS6URE-be3uv1o0HTK3B",
              "type": "code_line_v2",
            },
            {
              "children": [
                {
                  "text": "",
                },
              ],
              "id": "aKb1LQHtIRIX7icJerRkw",
              "type": "p",
            },
            {
              "children": [
                {
                  "text": "",
                },
              ],
              "id": "esmfUaEDdZdlYday4-b92",
              "type": "p",
            },
          ],
          "icon": undefined,
          "id": "TX9ZxP1TaYJ-K0X4S-562",
          "isHidden": undefined,
          "name": "New Tab",
          "type": "tab",
        },
      ]
    `);

    editor.apply({
      type: 'split_node',
      path: [0, 0],
      position: 37,
      properties: {},
    });
  });
});

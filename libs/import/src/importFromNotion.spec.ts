/* eslint-disable @typescript-eslint/no-explicit-any */
import { importDatabases } from './importFromNotion';

describe('Import notion databases', () => {
  it('returns one database', () => {
    expect(
      importDatabases([
        {
          object: 'database',
          id: '1',
          title: [
            {
              type: 'text',
              annotations: {
                bold: false,
                italic: false,
                strikethrough: false,
                underline: false,
                code: false,
                color: 'default',
              },
              plain_text: 'my database',
              href: null,
              text: { content: 'my database', link: null },
            },
          ],
          properties: {},
        },
      ])
    ).toMatchObject([
      {
        id: '1',
        name: 'my database',
      },
    ]);
  });
});

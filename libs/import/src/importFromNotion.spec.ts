/* eslint-disable @typescript-eslint/no-explicit-any */
import { importDatabases } from './importFromNotion';

describe('Import notion databases', () => {
  it('returns empty for an empty query', () => {
    expect(
      importDatabases({
        type: 'page_or_database',
        page_or_database: {},
        object: 'list',
        next_cursor: null,
        has_more: false,
        results: [],
      })
    ).toHaveLength(0);
  });

  it('returns one database', () => {
    expect(
      importDatabases({
        type: 'page_or_database',
        page_or_database: {},
        object: 'list',
        next_cursor: null,
        has_more: false,
        results: [
          {
            object: 'database',
            id: 'id',
            title: [
              {
                type: 'text',
                text: { content: 'my database' },
              },
            ],
          } as any,
        ],
      })
    ).toMatchObject([
      {
        id: 'id',
        name: 'my database',
      },
    ]);
  });
});

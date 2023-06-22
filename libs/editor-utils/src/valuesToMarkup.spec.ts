import {
  inlineChildToString,
  valueToMarkup,
  valuesToMarkup,
} from './valuesToMarkup';

describe('inlineChildToString', () => {
  it('should be able to parse a link', () => {
    expect(
      inlineChildToString({
        type: 'a',
        url: 'https://google.com',
        children: [
          {
            text: 'link',
          },
        ],
        id: '7caTq-8mKj1Fuoh1ggjTQ',
      })
    ).toEqual('[link](https://google.com)');
  });
});

describe('valueToMarkup', () => {
  it('should be able to parse a paragraph', () => {
    expect(
      valueToMarkup({
        id: 'OjoccC754LEnXJbyB3Ug9',
        type: 'p',
        children: [
          {
            text: 'Test paragraph',
          },
        ],
      })
    ).toEqual('Test paragraph');
  });

  it('should be able to parse a paragraph that contains a link', () => {
    expect(
      valueToMarkup({
        id: 'OjoccC754LEnXJbyB3Ug9',
        type: 'p',
        children: [
          {
            text: 'Here is a first ',
          },
          {
            type: 'a',
            url: 'https://google.com',
            children: [
              {
                text: 'with a link',
              },
            ],
            id: '7caTq-8mKj1Fuoh1ggjTQ',
          },
          {
            text: ' paragraph',
          },
        ],
      })
    ).toEqual('Here is a first [with a link](https://google.com) paragraph');
  });

  it('should be able to parse a codeline', () => {
    expect(
      valueToMarkup({
        id: 'h9rwQKFFvoFyVbum9GkP_',
        type: 'code_line',
        children: [
          {
            text: 'x = 3 * 12',
          },
        ],
      })
    ).toEqual('```\nx = 3 * 12\n```');
  });

  it('should be able to parse a table', () => {
    expect(
      valueToMarkup({
        id: 'ZK4oR8_A03dQFrut57mM0',
        type: 'table',
        children: [
          {
            id: 'npwN3Pr82-vQizhguUIAz',
            type: 'table-caption',
            children: [
              {
                id: '99xxGdQsSU6p0qW41a2YP',
                type: 'table-var-name',
                children: [
                  {
                    text: 'Table1',
                  },
                ],
              },
              {
                id: 'eENR_NLlxyj6du4enhm1n',
                type: 'table-column-formula',
                children: [
                  {
                    text: ' ',
                  },
                  {
                    id: 'ZJwBFipyS7p8kX-Kye3xs',
                    type: 'smart-ref',
                    blockId: 'GWGGf7XmDtJLafyC8ZEZU',
                    columnId: null,
                    children: [
                      {
                        text: '',
                      },
                    ],
                    lastSeenVariableName: 'Column1',
                  },
                  {
                    text: ' * 10%',
                  },
                ],
                columnId: 'YANR7XWkUF2Kl_77AnBzR',
              },
            ],
          },
          {
            id: 'E9UWtIo6M3O3b4VR6-6vY',
            type: 'tr',
            children: [
              {
                id: 'GWGGf7XmDtJLafyC8ZEZU',
                type: 'th',
                cellType: {
                  kind: 'anything',
                },
                children: [
                  {
                    text: 'Column1',
                  },
                ],
              },
              {
                id: '9BcjOBPn9ug9RyvP3ua7z',
                type: 'th',
                cellType: {
                  kind: 'anything',
                },
                children: [
                  {
                    text: 'Column2',
                  },
                ],
              },
              {
                id: 'YANR7XWkUF2Kl_77AnBzR',
                type: 'th',
                cellType: {
                  kind: 'table-formula',
                },
                children: [
                  {
                    text: 'Column3',
                  },
                ],
              },
            ],
          },
          {
            id: '0GHG1ISu1dQC4Pt21vXIG',
            type: 'tr',
            children: [
              {
                id: 'Nz5XlfkWYmz0zq-yVLWbZ',
                type: 'td',
                children: [
                  {
                    text: '$100',
                  },
                ],
              },
              {
                id: 'EY5hhLNXh6e68PGLzIDq_',
                type: 'td',
                children: [
                  {
                    text: '1',
                  },
                ],
              },
              {
                id: 'Z194-TU8OeT-t7KdqTNol',
                type: 'td',
                children: [
                  {
                    text: '',
                  },
                ],
              },
            ],
          },
          {
            id: 'YefYzrjuoAnL4W68eudgk',
            type: 'tr',
            children: [
              {
                id: 'rPJYos-QeHtmecABcmUay',
                type: 'td',
                children: [
                  {
                    text: '$200',
                  },
                ],
              },
              {
                id: 'DZ935uZ9k-dlYLuH3GrS0',
                type: 'td',
                children: [
                  {
                    text: '2',
                  },
                ],
              },
              {
                id: 'TeqtzpC27nGQcUebARiOx',
                type: 'td',
                children: [
                  {
                    text: '',
                  },
                ],
              },
            ],
          },
          {
            id: 'SVkTRWeU1W_x3ozLfO9d5',
            type: 'tr',
            children: [
              {
                id: 'dBCMTJ6VfJk0f2TdoucvI',
                type: 'td',
                children: [
                  {
                    text: '$300',
                  },
                ],
              },
              {
                id: 'M-Ktd1IYhqEUVW2hXOrT8',
                type: 'td',
                children: [
                  {
                    text: '3',
                  },
                ],
              },
              {
                id: '4szVIbucVqKCAw-OQ-9N-',
                type: 'td',
                children: [
                  {
                    text: '',
                  },
                ],
              },
            ],
          },
        ],
        version: 2,
        hideFormulas: false,
      })
    ).toEqual(`\`\`\`
Table1 = {
  Column1 = [$100, $200, $300]
  Column2 = [1, 2, 3]
  Column3 = Column1 * 10%
}
\`\`\``);
  });
});

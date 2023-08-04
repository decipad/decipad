import type { Root } from 'mdast';
import remarkParse from 'remark-parse';
import unified from 'unified';
import { markdownToValues, rootContentToValue } from './markdownToValues';

const stringToRootContent = (s: string) => {
  return (unified().use(remarkParse).parse(s) as Root).children[0];
};

describe('rootContentToValue', () => {
  it('should parse "# Title"', () => {
    const rc = stringToRootContent('# Title');
    expect(rootContentToValue(rc)).toMatchObject({
      children: [
        {
          text: 'Title',
        },
      ],
      id: expect.any(String),
      type: 'h1',
    });
  });

  it('should parse "## Title"', () => {
    const rc = stringToRootContent('## Title');
    expect(rootContentToValue(rc)).toMatchObject({
      children: [
        {
          text: 'Title',
        },
      ],

      id: expect.any(String),
      type: 'h2',
    });
  });

  it('should parse "### Title"', () => {
    const rc = stringToRootContent('### Title');
    expect(rootContentToValue(rc)).toMatchObject({
      children: [
        {
          text: 'Title',
        },
      ],

      id: expect.any(String),
      type: 'h3',
    });
  });

  it('should parse #### Title', () => {
    const rc = stringToRootContent('#### Title');
    expect(rootContentToValue(rc)).toMatchObject({
      children: [
        {
          text: 'Title',
        },
      ],

      id: expect.any(String),
      type: 'h3',
    });
  });

  it('should parse "paragraph"', () => {
    const rc = stringToRootContent('paragraph');
    expect(rootContentToValue(rc)).toMatchObject({
      children: [
        {
          text: 'paragraph',
        },
      ],

      id: expect.any(String),
      type: 'p',
    });
  });

  it('should parse "paragraph *with emphasis* in the middle"', () => {
    const rc = stringToRootContent('paragraph *with emphasis* in the middle');
    expect(rootContentToValue(rc)).toMatchObject({
      children: [
        {
          text: 'paragraph ',
        },
        {
          italic: true,
          text: 'with emphasis',
        },
        {
          text: ' in the middle',
        },
      ],
      id: expect.any(String),
      type: 'p',
    });
  });
  it('should parse "paragraph **with strong text** in the middle"', () => {
    const rc = stringToRootContent(
      'paragraph **with strong text** in the middle'
    );
    expect(rootContentToValue(rc)).toMatchObject({
      children: [
        {
          text: 'paragraph ',
        },
        {
          bold: true,
          text: 'with strong text',
        },
        {
          text: ' in the middle',
        },
      ],
      id: expect.any(String),
      type: 'p',
    });
  });

  it('should parse "Here is a first [with a link](https://google.com) paragraph"', () => {
    const rc = stringToRootContent(
      'Here is a first [with a link](https://google.com) paragraph'
    );
    expect(rootContentToValue(rc)).toMatchObject({
      children: [
        {
          text: 'Here is a first ',
        },
        {
          children: [
            {
              text: 'with a link',
            },
          ],
          id: expect.any(String),
          type: 'a',
          url: 'https://google.com',
        },
        {
          text: ' paragraph',
        },
      ],
      id: expect.any(String),
      type: 'p',
    });
  });

  it('should be able to parse an unordered list', () => {
    const rc = stringToRootContent(`* first item\n* second item\n* third item`);
    expect(rootContentToValue(rc)).toMatchObject({
      children: [
        {
          children: [
            {
              children: [{ text: 'first item' }],
              id: expect.any(String),
              type: 'lic',
            },
          ],
          id: expect.any(String),
          type: 'li',
        },
        {
          children: [
            {
              children: [{ text: 'second item' }],
              id: expect.any(String),
              type: 'lic',
            },
          ],
          id: expect.any(String),
          type: 'li',
        },
        {
          children: [
            {
              children: [{ text: 'third item' }],
              id: expect.any(String),
              type: 'lic',
            },
          ],
          id: expect.any(String),
          type: 'li',
        },
      ],
      id: expect.any(String),
      type: 'ul',
    });
  });

  it('should be able to parse an unordered list that uses "-"', () => {
    const rc = stringToRootContent(`- first item\n- second item`);
    expect(rootContentToValue(rc)).toMatchObject({
      children: [
        {
          children: [
            {
              children: [{ text: 'first item' }],
              id: expect.any(String),
              type: 'lic',
            },
          ],
          id: expect.any(String),
          type: 'li',
        },
        {
          children: [
            {
              children: [{ text: 'second item' }],
              id: expect.any(String),
              type: 'lic',
            },
          ],
          id: expect.any(String),
          type: 'li',
        },
      ],
      id: expect.any(String),
      type: 'ul',
    });
  });

  it('should be able to parse an unordered list that includes emphasis and bold', () => {
    const rc = stringToRootContent(
      `* first item\n* second *item*\n* third **item**`
    );
    expect(rootContentToValue(rc)).toMatchObject({
      children: [
        {
          children: [
            {
              children: [{ text: 'first item' }],
              id: expect.any(String),
              type: 'lic',
            },
          ],
          id: expect.any(String),
          type: 'li',
        },
        {
          children: [
            {
              children: [{ text: 'second ' }, { text: 'item', italic: true }],
              id: expect.any(String),
              type: 'lic',
            },
          ],
          id: expect.any(String),
          type: 'li',
        },
        {
          children: [
            {
              children: [{ text: 'third ' }, { text: 'item', bold: true }],
              id: expect.any(String),
              type: 'lic',
            },
          ],
          id: expect.any(String),
          type: 'li',
        },
      ],
      id: expect.any(String),
      type: 'ul',
    });
  });

  it('should parse "**Here is a piece of text that is all in bold, but with ***this part*** in italics.**"', () => {
    const rc = stringToRootContent(
      '**Here is a piece of text that is all in bold, but with ***this part*** in italics.**'
    );
    expect(rootContentToValue(rc)).toMatchObject({
      children: [
        {
          bold: true,
          text: 'Here is a piece of text that is all in bold, but with ',
        },
        {
          bold: true,
          italic: true,
          text: 'this part',
        },
        {
          bold: true,
          text: ' in italics.',
        },
      ],
      id: expect.any(String),
      type: 'p',
    });
  });
});

describe('markupToValues', () => {
  it('should parse a test document', () => {
    const doc = `# The main title

Followed by a paragraph, that includes *italics*, **bold**, and [a link](https://github.com); and then:

* some
* bullet
* points

...and another paragraph
  `;
    expect(markdownToValues(doc)).toMatchObject([
      {
        children: [
          {
            text: 'The main title',
          },
        ],

        id: expect.any(String),
        type: 'h1',
      },
      {
        children: [
          {
            text: 'Followed by a paragraph, that includes ',
          },
          {
            italic: true,
            text: 'italics',
          },
          {
            text: ', ',
          },
          {
            bold: true,
            text: 'bold',
          },
          {
            text: ', and ',
          },
          {
            id: expect.any(String),
            type: 'a',
            url: 'https://github.com',
            children: [
              {
                text: 'a link',
              },
            ],
          },
          {
            text: '; and then:',
          },
        ],

        id: expect.any(String),
        type: 'p',
      },
      {
        children: [
          {
            children: [
              {
                children: [
                  {
                    text: 'some',
                  },
                ],

                id: expect.any(String),
                type: 'lic',
              },
            ],

            id: expect.any(String),
            type: 'li',
          },
          {
            children: [
              {
                children: [
                  {
                    text: 'bullet',
                  },
                ],

                id: expect.any(String),
                type: 'lic',
              },
            ],

            id: expect.any(String),
            type: 'li',
          },
          {
            children: [
              {
                children: [
                  {
                    text: 'points',
                  },
                ],

                id: expect.any(String),
                type: 'lic',
              },
            ],

            id: expect.any(String),
            type: 'li',
          },
        ],

        id: expect.any(String),
        type: 'ul',
      },
      {
        children: [
          {
            text: '...and another paragraph',
          },
        ],

        id: expect.any(String),
        type: 'p',
      },
    ]);
  });

  it('should be able to parse an unordered list that uses "•"', () => {
    expect(markdownToValues(`• first item\n• second item`)).toMatchObject([
      {
        children: [
          {
            children: [
              {
                children: [{ text: 'first item' }],
                id: expect.any(String),
                type: 'lic',
              },
            ],
            id: expect.any(String),
            type: 'li',
          },
          {
            children: [
              {
                children: [{ text: 'second item' }],
                id: expect.any(String),
                type: 'lic',
              },
            ],
            id: expect.any(String),
            type: 'li',
          },
        ],
        id: expect.any(String),
        type: 'ul',
      },
    ]);
  });
});

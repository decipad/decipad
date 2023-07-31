import { markupToValues } from './markupToValues';

describe('markupToValues', () => {
  expect(
    markupToValues(`# Title

A paragraph, with *italics*, **bold**, and ~~strikethrough~~ followed by

* bullet
* points

\`\`\`JavaScript
// and some code
\`\`\`
`)
  ).toEqual([]);
});

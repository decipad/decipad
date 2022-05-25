import { Computer } from '../computer';

let computer: Computer;
beforeEach(() => {
  computer = new Computer();
});

const openSymbols = '["\'‘“\'"[({⟨]';
const closeSymbols = '["\'’”\'"\\])}⟩]';
const finalPunct = '[.?!]';
const enclosedSent = `(?<=\\s+|^)${openSymbols}?(.*?${finalPunct})(\\s${finalPunct})*${closeSymbols}?(?=\\s+|$)`;
const simpleSent = `(?<=\\s+|^)\\S(.*?${finalPunct})(\\s${finalPunct})*(?=\\s+|$)`;

// copied from natural.js SentenceTokenizer
const sentRE = new RegExp(`${enclosedSent}|${simpleSent}`, 'gs');


const splitSentences = (text: string) => {
  if (!text) {
    return [];
  }
  let lastIndex = 0;
  const sentences = [];
  const matches = text.match(sentRE);
  if (!matches?.length) {
    return [{ start: 0, end: text.length, text }];
  }
  for (const match of matches) {
    const start = lastIndex;
    const end = start + match.length;
    sentences.push({ start, end, text: match });
    lastIndex = end + 1;
  }
  return sentences;
};

it('Returns empty array if text is empty', () => {
  expect(splitSentences('')).toMatchInlineSnapshot(`Array []`);
});
it('Returns whole string if it cannot be split', () => {
  expect(splitSentences("There's no punctiation here")).toMatchInlineSnapshot(`
    Array [
      Object {
        "end": 27,
        "start": 0,
        "text": "There's no punctiation here",
      },
    ]
  `);
});

it('Split super basic period ended sentences', () => {
  expect(splitSentences('Hello world! Boring shit.')).toMatchInlineSnapshot(`
    Array [
      Object {
        "end": 12,
        "start": 0,
        "text": "Hello world!",
      },
      Object {
        "end": 25,
        "start": 13,
        "text": "Boring shit.",
      },
    ]
  `);
});

it('Works on multiline strings', () => {
  expect(
    splitSentences(
      'This string.\nHas a lot. Of sentences.\nDistributed in\nmultiple lines.'
    )
  ).toMatchInlineSnapshot(`
    Array [
      Object {
        "end": 12,
        "start": 0,
        "text": "This string.",
      },
      Object {
        "end": 23,
        "start": 13,
        "text": "Has a lot.",
      },
      Object {
        "end": 37,
        "start": 24,
        "text": "Of sentences.",
      },
      Object {
        "end": 68,
        "start": 38,
        "text": "Distributed in
    multiple lines.",
      },
    ]
  `);
});

it.todo('multiline strings work');

// expect.addSnapshotSerializer[{
//   test: [] => // is result from thing
//   serialize: [] => // result from string as readable snapshot
// }]

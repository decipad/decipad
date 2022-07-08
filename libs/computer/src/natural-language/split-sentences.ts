const openSymbols = '["\'‘“\'"[({⟨]';
const closeSymbols = '["\'’”\'"\\])}⟩]';
const finalPunct = '[.?!]';
const enclosedSent = `(?<=\\s+|^)${openSymbols}?(.*?${finalPunct})(\\s${finalPunct})*${closeSymbols}?(?=\\s+|$)`;
const simpleSent = `(?<=\\s+|^)\\S(.*?${finalPunct})(\\s${finalPunct})*(?=\\s+|$)`;
const remainder = '(?<=\\s*)\\S.*?(?=\\s*$)';

// copied from natural.js SentenceTokenizer
const sentRE = new RegExp(`${enclosedSent}|${simpleSent}|${remainder}`, 'gs');
const knownAbbrvsRE = new RegExp(
  [
    '[A-Z].[A-Z](?:.[A-Z])*',
    'approx',
    'appt',
    'apt',
    'c/o',
    'dept',
    'est',
    'Inc',
    'min',
    'misc',
    'Mr',
    'Mrs',
    'no',
    'tel',
    'temp',
    'vet',
    'vs',
  ].join('|') + finalPunct
);

export interface TextRange {
  offset: number;
  length: number;
  text: string;
}

export const splitSentences = (paragraphText: string) => {
  if (!paragraphText) {
    return [];
  }
  let lastIndex = 0;
  const splits: TextRange[] = [];
  const matches = paragraphText.match(sentRE);
  if (!matches?.length) {
    return [{ offset: 0, length: paragraphText.length, text: paragraphText }];
  }
  for (const match of matches) {
    const offset = lastIndex;
    splits.push({ offset, length: match.length, text: match });
    lastIndex = offset + match.length + 1;
  }
  const sentences: TextRange[] = [];
  for (let i = 0; i < splits.length; i++) {
    const s = splits[i];
    if (knownAbbrvsRE.test(s.text) && i + 1 < splits.length) {
      const { offset } = s;
      const length = s.length + splits[i + 1].length;
      sentences.push({
        offset,
        length,
        text: paragraphText.slice(offset, offset + length),
      });
      i++;
      continue;
    }
    if (s.length) {
      sentences.push(s);
    }
  }
  return sentences;
};

const openSymbols = '["\'‘“\'"[({⟨]';
const closeSymbols = '["\'’”\'"\\])}⟩]';
const finalPunct = '[.?!]';
const enclosedSent = `(?<=\\s+|^)${openSymbols}?(.*?${finalPunct})(\\s${finalPunct})*${closeSymbols}?(?=\\s+|$)`;
const simpleSent = `(?<=\\s+|^)\\S(.*?${finalPunct})(\\s${finalPunct})*(?=\\s+|$)`;

// copied from natural.js SentenceTokenizer
const sentRE = new RegExp(`${enclosedSent}|${simpleSent}`, 'gs');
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

interface SentenceOffsets {
  start: number;
  end: number;
  text: string;
}

export const splitSentences = (text: string) => {
  if (!text) {
    return [];
  }
  let lastIndex = 0;
  const splits: SentenceOffsets[] = [];
  const matches = text.match(sentRE);
  if (!matches?.length) {
    return [{ start: 0, end: text.length, text }];
  }
  for (const match of matches) {
    const start = lastIndex;
    const end = start + match.length;
    splits.push({ start, end, text: match });
    lastIndex = end + 1;
  }
  const sentences: SentenceOffsets[] = [];
  for (let i = 0; i < splits.length; i++) {
    const s = splits[i];
    if (knownAbbrvsRE.test(s.text)) {
      const { start } = s;
      const { end } = splits[i + 1];
      sentences.push({ start, end, text: text.slice(start, end) });
      i++;
      continue;
    }
    sentences.push(s);
  }
  return sentences;
};

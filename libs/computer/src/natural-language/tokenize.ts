import { TextRange } from './split-sentences';

const split = (text: string) => {
  const tokenRE = /([A-zÀ-ÿ-]+|[0-9,'._]+|.|!|\?|'|"|:|;|-)/gi;
  let match;
  const tokens: TextRange[] = [];
  while ((match = tokenRE.exec(text))) {
    const offset = match.index;
    tokens.push({ offset, length: match[0].length, text: match[0] });
  }
  return tokens;
};

console.log = (s) => {
  process.stdout.write(`${s}\n`);
};

export const tokenize = (text: string) => {
  const tokenCandidates = split(text).filter((s) => /\S/.test(s.text));
  const tokens: TextRange[] = [];
  let i = 0;
  while (i < tokenCandidates.length) {
    const tok = tokenCandidates[i];
    if (/[\d]$/.test(tok.text)) {
      for (let j = i + 1; j < tokenCandidates.length; j++) {
        const nextTok = tokenCandidates[j];
        if (!/^[\d]/.test(nextTok.text)) {
          i = j;
          break;
        }
        tok.text = text.slice(tok.offset, nextTok.offset + nextTok.length);
        tok.length = tok.text.length;
      }
    }
    i++;
    tokens.push(tok);
  }
  return tokens;
};

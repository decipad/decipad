import { TextRange } from './split-sentences';

const wordRE = '[A-zÀ-ÿ-]+';
const endNumberRE = '[0-9]';
const middleNumberRE = '[-0-9,\'./_()]';
const startNumberRE = '[-0-9]';
const numberRE = `${startNumberRE}?${endNumberRE}` + `|`
               + `${startNumberRE}${middleNumberRE}+${endNumberRE}` ;
const punctRE = '[.!\?\'":;-]';

export const split = (text: string) => {
  const tokenRE = new RegExp(`${wordRE}|${numberRE}|${punctRE}|.`, 'gi');
  let match;
  const tokens: TextRange[] = [];
  while ((match = tokenRE.exec(text))) {
    const offset = match.index;
    tokens.push({ offset, length: match[0].length, text: match[0] });
  }
  return tokens;
};

export const tokenize = (text: string) => {
  const tokenCandidates = split(text).filter((s) => /\S/.test(s.text));
  let tokens = mergeNumbers(tokenCandidates, text);
  return tokens;
};

const mergeNumbers = (tokens: TextRange[], text: string) => {
  const newTokens: TextRange[] = [];
  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    if (/[\d]$/.test(tok.text)) {
      for (let j = i + 1; j < tokens.length; j++) {
        const nextTok = tokens[j];
        if (!/^[\d]/.test(nextTok.text)) {
          break;
        }
        tok.text = text.slice(tok.offset, nextTok.offset + nextTok.length);
        tok.length = tok.text.length;
        i=j;
      }
    }
    i++;
    newTokens.push(tok);
  }
  return newTokens;
};


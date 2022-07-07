import { TextRange } from './split-sentences';

export const findNumberCandidates = (text: string): TextRange[] => {
  const numberRE = /(?:[-+])?(?:\d+[-./,+'])*\d+(?:[-.,+']\d+)*(?:[\w])*/g;
  const matches = text.match(numberRE);
  if (!matches?.length) {
    return [];
  }
  const numbers: TextRange[] = [];
  let match;
  while ((match = numberRE.exec(text))) {
    const offset = match.index;
    numbers.push({ offset, length: match[0].length, text: match[0] });
  }
  return numbers;
};

// TDB
// thousands candidates [',._ ]
// decimal candidates [',.·]

//   a. it can appear only once
//   b. if there are no more chars, return {unknown: char}
// 3 if there are more, decimal is fixed
//   d. check whether there is only one other, possibly repeated multiple times

type FindSeparatorsResult =
  | { unknown: string }
  | { decimal: string }
  | { thousands: string }
  | { tooManySepChars: true }
  | { noSepChars: true };

export const findSeparators = (str: string): FindSeparatorsResult => {
  const thouChars = new Set(["'", ',', '.', '_', ' ', '\\t']);
  const decChars = new Set(["'", ',', '.', '·']);
  const chars = new Set([...thouChars, ...decChars]);
  const charsRE = new RegExp(`[${Array.from(chars).join('')}]`, 'g');

  // check which chars candidates are present
  const matches = str.match(charsRE);
  if (!matches || !matches.length) {
    return {noSepChars: true};
  }
  if (matches.length === 1) {
    const char = matches[0];
    // char can only be thousands separator
    if(thouChars.has(char) && !decChars.has(char)){
      return {thousands: char};
    }
    // char can only be decimal separator
    if(!thouChars.has(char) && decChars.has(char)){
      return {decimal: char};
    }
    // char can be either one
    return {unknown: char};
    // BUT IF ONLY 1 DIGIT TO THE RIGHT, SHOULD PROBABLY BE DEC
  }
  const charsInStr = new Set(matches);
  if (charsInStr.size === 1) {
    return { thousands: matches[0] };
  }
  if (charsInStr.size === 2) {
    return {
      decimal: matches[matches.length-1],
      thousands: matches[0]
    };
  }
  // charsInStr.size > 2
  return {tooManySepChars: true};
};

export const normalizeNumber = (text: string): string => {
  let res = text;

  // remove spaces or underscores at the start, end or between digits
  res = res.replace(/^[_ ]+(\d)/g, '$1');
  res = res.replace(/(\d)[_ ]+$/g, '$1');
  res = res.replace(/(\d)[_ ]+(\d)/g, '$1$2');

  return res;
};

// Your bonus payout for this half is 14,411.81 $

//
//  return {
//    original: number,
//    normalized:
//    // value
//    decSep,
//    thouSep
//  }
// }

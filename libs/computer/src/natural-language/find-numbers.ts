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

// Your bonus payout for this half is 14,411.81 $

// export const normalizeNumber = (number: string) => {
//  let decSep = '';
//  let thouSep = '';
//
//  // 10 000 -> thouSep = ' '
//  if(/^\d{1,3}( \d{3})+/){}
//
//  // 10'000 -> thouSep = '
//  if(/(['‘’])/.test(number)){
//    thouSep = RegExp.$1;
//  }
//
//  // 10,000.1 -> thouSep = ,  decSep = .
//  if(!thouSep && /\d+(?:,\d+)+\.\d+/){
//    decSep = '.';
//    thouSep = ',';
//  }
//
//  // 10,000.1 -> thouSep = .  decSep = ,
//  if(!thouSep && /\d+(?:\.\d+)+,\d+/){
//    decSep = ',';
//    thouSep = '.';
//  }
//
//  const normalized = number.replace(new RegExp(thouSep, 'g'), '')
//                           .replace(new RegExp(decSep))
//
//  return {
//    original: number,
//    normalized:
//    // value
//    decSep,
//    thouSep
//  }
// }

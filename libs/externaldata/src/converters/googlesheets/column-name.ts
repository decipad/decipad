const base = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  'N',
  'O',
  'P',
  'Q',
  'R',
  'S',
  'T',
  'U',
  'V',
  'W',
  'X',
  'Y',
  'Z',
];

export function columnNameFromIndex(index: number): string {
  const oneDigitIndex = index % base.length;
  const name = base[oneDigitIndex];
  if (index > base.length) {
    return name + columnNameFromIndex(index - base.length);
  }
  return name;
}

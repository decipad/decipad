import { inferDate } from './inferDate';

const allowedDayDateFormats = [
  'yyyy/MM/dd',
  'yyyy-MM-dd',
  'dd/MM/yyyy',
  'dd-MM-yyyy',
];

export const inferDayDate = (text: string) =>
  (text.length === 10 && inferDate(text, 'day', allowedDayDateFormats)) ||
  undefined;

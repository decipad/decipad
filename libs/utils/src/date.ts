import { isValid, parse } from 'date-fns';
import { DateTime } from 'luxon';

export const printDate = (date: bigint | undefined) =>
  DateTime.fromMillis(Number(date)).toUTC().toString();

const isValidDate = (d: Date | undefined): d is Date => {
  return d != null && !Number.isNaN(d.valueOf());
};

export const dateFromMillis = (millis: bigint): DateTime =>
  DateTime.fromMillis(Number(millis)).toUTC();

export const parseDate = (text: string, format: string): bigint | undefined => {
  const refDate = new Date();
  const date = parse(text, format, refDate);
  if (!isValid(date) || !isValidDate(date)) {
    return undefined;
  }
  return BigInt(date.getTime());
};

export type TimeSpecificity = 'quarter'; // only quarter for now

export const formatDate = (date: bigint, format: string) =>
  dateFromMillis(date).toFormat(format);

export const startOfDate = (
  date: bigint,
  specificity: TimeSpecificity
): bigint => BigInt(dateFromMillis(date).startOf(specificity).toMillis());

import {
  BigQueryDate,
  BigQueryDatetime,
  BigQueryTimestamp,
  BigQueryTime,
  BigQueryInt,
} from '@google-cloud/bigquery';

const prepareCellForJSON = (cell: unknown): unknown => {
  if (
    cell instanceof BigQueryDate ||
    cell instanceof BigQueryDatetime ||
    cell instanceof BigQueryTimestamp ||
    cell instanceof BigQueryTime ||
    cell instanceof BigQueryInt
  ) {
    return cell.value;
  }
  return cell;
};

export const prepareForJSON = (
  data: Record<string, Array<unknown>>
): Record<string, Array<unknown>> =>
  Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      (Array.isArray(value) ? value : [value]).map(prepareCellForJSON),
    ])
  );

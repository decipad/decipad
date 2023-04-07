import { Result, SerializedType } from '@decipad/computer';
import {
  allArraysHaveSameLength,
  allElementsAreDefined,
  getDefined,
} from '@decipad/utils';
import { OneResult } from 'libs/language/src/result';
import { AggregationColumn, AggregationColumnResult } from '../types';
import { aggregationColumnName } from './aggregationColumnName';

export interface BuildTableProps {
  sourceColumnNames: Array<string | undefined>;
  sourceResults: Array<Result.Result<'column'> | undefined>;
  aggregationTypes: Array<AggregationColumnResult | undefined>;
  aggregationValues: Array<AggregationColumn | undefined>;
}

export const buildTable = ({
  sourceColumnNames,
  sourceResults,
  aggregationTypes,
  aggregationValues,
}: BuildTableProps): Result.Result<'table'> | undefined => {
  // eslint-disable-next-line no-console
  console.log({
    sourceColumnNames,
    sourceResults,
    aggregationTypes,
    aggregationValues,
  });

  if (
    !allArraysHaveSameLength(
      sourceResults.map((sourceResult) => sourceResult?.value)
    ) ||
    !allArraysHaveSameLength(aggregationValues) ||
    !allElementsAreDefined(sourceColumnNames) ||
    !allElementsAreDefined(sourceResults) ||
    !allElementsAreDefined(aggregationValues) ||
    sourceColumnNames.length < 1
  ) {
    return undefined;
  }

  const columnNames: Array<string> = [];
  const columnTypes: Array<SerializedType> = [];
  const columnValues: Array<OneResult[]> = [];

  sourceColumnNames.forEach((columnName, index) => {
    columnNames.push(columnName);
    columnTypes.push(sourceResults[index].type);
    const aggregationType = aggregationTypes[index];
    const aggregationValue = aggregationValues[index];
    if (aggregationType != null && aggregationValue != null) {
      const aggColumnName = aggregationColumnName(columnName, aggregationType);
      columnNames.push(aggColumnName);
      columnTypes.push(aggregationType.aggregationResult.type);
      columnValues.push(aggregationType.aggregationResult.value as OneResult[]);
    }
  });

  return {
    type: {
      kind: 'table',
      columnNames,
      columnTypes,
      indexName: getDefined(columnNames[0]),
    },
    value: columnValues,
  };
};

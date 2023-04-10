import { Result } from '@decipad/computer';
import { BehaviorSubject } from 'rxjs';
import { trimArrayRight } from '@decipad/utils';
import type { DataViewContextValue } from './DataViewResultContext';
import { AggregationColumn, AggregationColumnResult } from '../types';
import { buildTable } from './buildTable';

const EMPTY_TABLE: Result.Result<'table'> = {
  type: {
    kind: 'table',
    columnNames: [],
    columnTypes: [],
    indexName: '',
  },
  value: [],
};

export class DataViewContextValueImpl implements DataViewContextValue {
  private sourceColumnNames: Array<string | undefined> = [];
  private sourceResults: Array<Result.Result<'column'> | undefined> = [];
  private aggregationValues: Array<AggregationColumn | undefined> = [];
  private aggregationTypes: Array<AggregationColumnResult | undefined> = [];
  public tableResult = new BehaviorSubject(EMPTY_TABLE);

  public setSourceColumnName(columnIndex: number, columnName: string) {
    this.sourceColumnNames[columnIndex] = columnName;
  }
  public unsetSourceColumnName(columnIndex: number) {
    this.sourceColumnNames[columnIndex] = undefined;
    this.sourceColumnNames = trimArrayRight(this.sourceColumnNames);
  }

  public setSourceColumn(
    columnIndex: number,
    columnResult: Result.Result<'column'>
  ) {
    this.sourceResults[columnIndex] = columnResult;
    this.maybeEmitTable();
  }
  public unsetSourceColumn(columnIndex: number) {
    this.sourceResults[columnIndex] = undefined;
    this.sourceResults = trimArrayRight(this.sourceResults);
    this.maybeEmitTable();
  }

  public setAggregationColumnResult(
    columnIndex: number,
    groupIndex: number,
    result: AggregationColumnResult
  ) {
    {
      let aggregationColumn = this.aggregationValues[columnIndex];
      if (aggregationColumn == null) {
        aggregationColumn = [];
        this.aggregationValues[columnIndex] = aggregationColumn;
      }
      aggregationColumn[groupIndex] = result.value;
    }

    this.aggregationTypes[columnIndex] = result;

    this.maybeEmitTable();
  }

  public unsetAggregationColumnResult(columnIndex: number, groupIndex: number) {
    const aggregationColumn = this.aggregationValues[columnIndex];
    if (aggregationColumn) {
      aggregationColumn[groupIndex] = undefined;
    }
  }

  private maybeEmitTable() {
    const table = buildTable({
      sourceColumnNames: this.sourceColumnNames,
      sourceResults: this.sourceResults,
      aggregationTypes: this.aggregationTypes,
      aggregationValues: this.aggregationValues,
    });
    if (table != null) {
      this.tableResult.next(table);
    }
  }
}

import { RuntimeError } from '../RuntimeError';
import type {
  GenericResultGenerator,
  OneResult,
  ResultGenerator,
} from '../Result';
import type { TableValue } from './TableValue';
import { count, first, map, slice, unzip } from '@decipad/generator-utils';
import { GeneratorColumn } from './GeneratorColumn';
import type { Type } from '..';
import { typedResultToValue } from '../utils/typedResultToValue';
import { fromGeneratorFunctionPromiseToGeneratorFunction } from '../utils/fromGeneratorFunctionPromiseToGeneratorFunction';

type TableRowGenerator = (
  start?: number,
  end?: number
) => AsyncGenerator<OneResult[]>;

export class GeneratorTable implements TableValue {
  generateRows: TableRowGenerator;
  columnNames: string[];
  columnTypes: Type[];

  constructor(
    generateRows: TableRowGenerator,
    columnNames: string[],
    columnTypes: Type[]
  ) {
    this.generateRows = generateRows;
    this.columnNames = columnNames;
    this.columnTypes = columnTypes;
  }

  static fromNamedColumns(
    gen: TableRowGenerator,
    columnNames: string[] = [],
    columnTypes: Type[] = []
  ) {
    return new GeneratorTable(gen, columnNames, columnTypes);
  }

  async tableRowCount(): Promise<number | undefined> {
    return count(this.generateRows());
  }

  getColumn(name: string) {
    const index = this.columnNames.indexOf(name);
    if (index < 0) {
      throw new RuntimeError(`Missing column ${name}`);
    }

    const colGenPromise = typedResultToValue(this.columnTypes[index]).then(
      async (value) => this.getColumnOneResultGenFunction(index, value)
    );
    return GeneratorColumn.fromGenerator(
      fromGeneratorFunctionPromiseToGeneratorFunction(colGenPromise)
    );
  }

  private async getColumnOneResultGenFunction<T>(
    index: number,
    mapFn: (result: OneResult) => T
  ): Promise<GenericResultGenerator<T>> {
    return first(unzip(this.generateRows(), this.columnNames.length)).then(
      (colGens) => {
        const colGen = colGens[index];
        if (!colGen) {
          throw new Error(`Column index ${index} out of bounds`);
        }
        return (start?: number, end?: number) =>
          map(slice(colGen, start, end), mapFn);
      }
    );
  }

  async getData(): Promise<ResultGenerator[]> {
    return first(unzip(this.generateRows(), this.columnNames.length)).then(
      (colGens) =>
        colGens.map(
          (colGen): ResultGenerator =>
            (start?: number, end?: number) =>
              slice(colGen, start, end)
        )
    );
  }
}

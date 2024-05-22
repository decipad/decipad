/* eslint-disable prefer-destructuring */
import { SimpleTableCellType, TableCellType } from '@decipad/editor-types';
import { Result } from '@decipad/language-types';
import { LiveConnectionWorker } from 'libs/live-connect/src/types';

export class CSVRunner {
  // Specific to CSV
  private url: string;

  // Generic to any runner
  private types: Array<SimpleTableCellType | undefined>;

  private worker: LiveConnectionWorker | undefined;

  constructor(url: string) {
    this.url = url;
    this.types = [];
  }

  public async initWorker(): Promise<void> {
    const { createWorker } = await import(
      '../../../live-connect/src/createWorker'
    );
    this.worker = createWorker();
  }

  public deinitWorker(): void {
    if (this.worker == null) {
      return;
    }

    this.worker.terminate();
  }

  private getWorker(): LiveConnectionWorker {
    const worker = this.worker;
    if (worker == null) {
      throw new Error('Worker is not initialized');
    }

    return worker;
  }

  private getSubscribeTypes(): Record<number, TableCellType> {
    const typeRecord: Record<number, TableCellType> = {};

    for (const [index, t] of this.types.entries()) {
      if (t == null) {
        continue;
      }

      typeRecord[index] = t;
    }

    return typeRecord;
  }

  public async import(): Promise<Result.Result | undefined> {
    const worker = this.getWorker();

    let resolveProm: (_: Result.Result | undefined) => void = () => {};

    const resultPromise = new Promise<Result.Result | undefined>((resolve) => {
      resolveProm = resolve;
    });

    const unsubPromise = worker.subscribe(
      {
        url: this.url,
        columnTypeCoercions: this.getSubscribeTypes(),

        source: 'csv',
        useFirstRowAsHeader: true,
        maxCellCount: 10_000_000,
      },
      async (_, res) => {
        if (res.loading == null || res.loading) {
          return;
        }
        const unsubValue = await unsubPromise;

        resolveProm(res.result);
        unsubValue();
      }
    );

    return resultPromise;
  }
}

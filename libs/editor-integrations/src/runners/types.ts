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

  private rawResult: string;

  private init: Promise<void>;

  constructor(url?: string) {
    this.url = url ?? '';
    this.types = [];
    this.rawResult = '';

    this.init = this.initWorker();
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

  public setUrl(url: string): void {
    this.url = url;
  }

  public getUrl(): string {
    return this.url;
  }

  public getRawResult(): string {
    return this.rawResult;
  }

  public setTypes(types: Array<SimpleTableCellType | undefined>): void {
    this.types = types;
  }

  public setTypeIndex(
    index: number,
    type: SimpleTableCellType | undefined
  ): void {
    this.types[index] = type;
  }

  private async getWorker(): Promise<LiveConnectionWorker> {
    const worker = this.worker;
    if (worker == null) {
      throw new Error('Worker is not initialized');
    }

    await this.init;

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
    const worker = await this.getWorker();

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

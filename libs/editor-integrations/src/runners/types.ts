/* eslint-disable prefer-destructuring */
import { SimpleTableCellType, TableCellType } from '@decipad/editor-types';
import { importFromJSONAndCoercions } from '@decipad/import';
import { Result } from '@decipad/language-interfaces';
import { SafeJs } from '@decipad/safejs';
import { BackendUrl } from '@decipad/utils';
import { LiveConnectionWorker } from 'libs/live-connect/src/types';

export interface GenericRunner {
  import: () => Promise<Result.Result | undefined>;

  getRawResult: () => string;
  getLatestResult: () => Result.Result | undefined;
}

export abstract class GenericContainerRunner implements GenericRunner {
  private types: Array<SimpleTableCellType | undefined>;
  private rawResult: string;
  private latestResult: Result.Result | undefined;

  constructor(types?: Array<SimpleTableCellType | undefined>) {
    this.types = types ?? [];
    this.rawResult = '';
  }

  public getRawResult(): string {
    return this.rawResult;
  }

  public getLatestResult(): Result.Result | undefined {
    return this.latestResult;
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

  public getSubscribeTypes(): Record<number, TableCellType> {
    const typeRecord: Record<number, TableCellType> = {};

    for (const [index, t] of this.types.entries()) {
      if (t == null) {
        continue;
      }

      typeRecord[index] = t;
    }

    return typeRecord;
  }

  public getTypes(): Array<SimpleTableCellType | undefined> {
    return this.types;
  }

  public async import(): Promise<Result.Result | undefined> {
    return undefined;
  }
}

export class URLRunner extends GenericContainerRunner implements GenericRunner {
  // Specific to CSV
  private url: string;

  // Generic to any runner
  private worker: LiveConnectionWorker | undefined;

  private init: Promise<void>;

  constructor(url?: string, types?: Array<SimpleTableCellType | undefined>) {
    super(types);

    this.url = url ?? '';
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

  private async getWorker(): Promise<LiveConnectionWorker> {
    await this.init;

    const worker = this.worker;
    if (worker == null) {
      throw new Error('Worker is not initialized');
    }

    return worker;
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

export class CodeRunner
  extends GenericContainerRunner
  implements GenericRunner
{
  private worker: SafeJs;
  private vars: Record<string, string>;

  public code: string;

  constructor(
    notebookId: string,
    types?: Array<SimpleTableCellType | undefined>
  ) {
    super();

    if (types != null) {
      this.setTypes(types);
    }

    this.code = '';
    this.vars = {};

    this.worker = new SafeJs(
      () => {},
      () => {},
      { fetchProxyUrl: BackendUrl.fetchProxy(notebookId).toString() }
    );
  }

  public async import(): Promise<Result.Result | undefined> {
    const value = await this.worker.execute(this.code, this.vars);

    if (value instanceof Error || value == null) {
      return undefined;
    }

    return importFromJSONAndCoercions(value, this.getTypes());
  }

  public deinit(): void {
    this.worker.kill();
  }
}

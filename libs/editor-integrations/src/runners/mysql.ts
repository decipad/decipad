
import { assert } from '@decipad/utils';
import { Options, PartialOptions, Runner } from './runner';
import { SQLBlockIntegration } from 'libs/editor-types/src/integrations';
import { importFromUnknownJson } from '@decipad/import';
import { getNotebookStore } from '@decipad/notebook-state';
import { pushResultToComputer } from '@decipad/computer-utils';

type T = 'mySql';
type O = Omit<SQLBlockIntegration, 'type'>;
export class SQLRunner extends Runner<T, O> {
  public readonly type = 'mySql' as const;

  public resourceName: string | undefined = undefined;

  public assertOptions(
    opts: Pick<PartialOptions<T, O>, 'runner' | 'importer'>
  ): asserts opts is Options<T, O> {
    assert(
      opts.runner.url !== undefined &&
      opts.runner.query !== undefined
    );
  }

  protected fetchData(): Promise<Uint8Array> {
    throw new Error('Method not in use.');
  }

  override async import(): Promise<string | undefined | Error> {
    assert(this.name !== undefined);
    this.assertOptions(this.options);
    const json = await fetch(this.options.runner.url, {
      body: this.options.runner.query,
      method: 'POST',
    })
      .then((res) => res.json());

    const computer = getNotebookStore(this.padId).getState().computer!;
    const result = await importFromUnknownJson(computer, json, { useFirstRowAsHeader: this.options.importer.isFirstHeaderRow });
    await pushResultToComputer(computer, this.id, this.name, result);
    return this.id;
  }
}

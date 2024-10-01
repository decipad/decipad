import { assert } from '@decipad/utils';
import { Options, Runner } from './runner';
import { importFromUnknownJson } from '@decipad/import';
import { getNotebookStore } from '@decipad/notebook-state';
import { pushResultToComputer } from '@decipad/computer-utils';
import { IntegrationTypes } from '@decipad/editor-types';

type T = 'mySql';
type O = Omit<IntegrationTypes.SQLBlockIntegration, 'type'>;
export class SQLRunner extends Runner<T, O> {
  public readonly type = 'mySql' as const;

  public resourceName: string | undefined = undefined;

  public assertedOptions(): Pick<Options<'mySql', O>, 'runner' | 'importer'> {
    assert(
      this.options.runner.url != null && this.options.runner.query != null
    );

    return this.options as Pick<Options<'mySql', O>, 'runner' | 'importer'>;
  }

  protected fetchData(): Promise<Uint8Array> {
    throw new Error('Method not in use.');
  }

  override async import(): Promise<string | undefined | Error> {
    assert(this.name !== undefined);
    const options = this.assertedOptions();

    const json = await fetch(options.runner.url, {
      body: this.options.runner.query,
      method: 'POST',
    }).then((res) => res.json());

    const computer = getNotebookStore(this.padId).getState().computer!;
    const result = await importFromUnknownJson(computer, json, {});
    await pushResultToComputer(computer, this.id, this.name, result);
    return this.id;
  }
}

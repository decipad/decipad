import { assert } from '@decipad/utils';
import { Options, Runner } from './runner';
import { CSVIntegration } from 'libs/editor-types/src/integrations';

type T = 'csv';
type O = Omit<CSVIntegration, 'type'>;
export class CSVRunner extends Runner<T, O> {
  public readonly type = 'csv' as const;

  public resourceName: string | undefined = undefined;

  public assertedOptions(): Pick<Options<T, O>, 'runner' | 'importer'> {
    assert(this.options.runner.csvUrl !== undefined);

    return this.options as Pick<Options<T, O>, 'runner' | 'importer'>;
  }

  protected fetchData(): Promise<Uint8Array> {
    this.assertedOptions(this.options);
    return fetch(this.options.runner.csvUrl)
      .then((res) => res.arrayBuffer())
      .then((res) => new Uint8Array(res));
  }
}

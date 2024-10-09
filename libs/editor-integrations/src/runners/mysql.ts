import { assert } from '@decipad/utils';
import { Options, Runner } from './runner';
import { IntegrationTypes } from '@decipad/editor-types';

/** Matches on `{{var_name}}` etc. */
export const varIdentifierRegex = /{{\s*([_$a-z][_$a-z0-9]*)\s*}}/gi;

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

  public intoIntegrationType(): IntegrationTypes.IntegrationTypes {
    const options = this.assertedOptions();
    return {
      type: 'mysql',
      ...options.runner,
    };
  }

  protected fetchData(): Promise<Uint8Array> {
    const options = this.assertedOptions();
    return fetch(options.runner.url, {
      body: this.options.runner.query,
      method: 'POST',
    })
      .then((res) => res.arrayBuffer())
      .then((res) => new Uint8Array(res));
  }
}

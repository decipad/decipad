/* eslint-disable no-console */
import { IntegrationTypes } from '@decipad/editor-types';
import { getVariablesFromComputer } from '@decipad/computer-utils';
import type { Computer } from '@decipad/computer';
import { fetch } from '@decipad/fetch';
import { assert } from '@decipad/utils';
import { type Options, Runner } from './runner';
import { applyToTemplate } from './utils';

type T = 'datalake';
type O = Omit<IntegrationTypes.DataLakeBlockIntegration, 'type'>;
export class DataLakeRunner extends Runner<T, O> {
  public readonly type = 'datalake' as const;

  public resourceName: string | undefined = undefined;

  public assertedOptions(): Pick<
    Options<'datalake', O>,
    'runner' | 'importer'
  > {
    console.log('assertedOptions', this.options);
    assert(this.options.runner.query != null, 'query is required');
    assert(this.options.runner.time != null, 'time is required');
    return this.options as Pick<Options<'datalake', O>, 'importer' | 'runner'>;
  }

  public intoIntegrationType(): IntegrationTypes.IntegrationTypes {
    const options = this.assertedOptions();
    return {
      type: 'datalake',
      query: options.runner.query,
      time: options.runner.time,
    };
  }

  protected async fetchData(computer: Computer): Promise<Uint8Array> {
    const options = this.assertedOptions();

    const variables = getVariablesFromComputer(computer);

    const res = await fetch('/api/datalake/query', {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify({
        notebookId: this.padId,
        query: applyToTemplate(options.runner.query, variables),
        time: options.runner.time,
      }),
      method: 'POST',
    });

    if (res.status !== 200) {
      const msg = (await res.json()) || {};
      throw new Error(
        `Failed to fetch SQL data - ${
          msg.message ?? `got status ${res.status}`
        }`
      );
    }

    return res.arrayBuffer().then((arr) => new Uint8Array(arr));
  }
}

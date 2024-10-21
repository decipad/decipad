import { IntegrationTypes } from '@decipad/editor-types';
import { Options, Runner } from './runner';
import { assert } from '@decipad/utils';

type T = 'gSheets';
type O = Omit<IntegrationTypes.GoogleSheetIntegration, 'type'>;

export class GSheetRunner extends Runner<T, O> {
  public type = 'gSheets' as const;

  public resourceName: { sheet: string; subsheet: string } | undefined =
    undefined;

  public assertedOptions(): Pick<Options<T, O>, 'runner' | 'importer'> {
    assert(this.options.runner.spreadsheetUrl != null);

    return this.options as Pick<Options<T, O>, 'runner' | 'importer'>;
  }
  public intoIntegrationType(): IntegrationTypes.IntegrationTypes {
    const options = this.assertedOptions();

    return {
      type: 'gsheets',
      ...options.runner,
    };
  }

  public setUrl(url: string) {
    this.options.runner.spreadsheetUrl = url;
  }

  public setResourceName(resourceName: Partial<GSheetRunner['resourceName']>) {
    this.resourceName = {
      sheet: '',
      subsheet: '',
      ...this.resourceName,
      ...resourceName,
    };
  }

  protected async fetchData(): Promise<Uint8Array> {
    const options = this.assertedOptions();

    const res = await fetch(options.runner.spreadsheetUrl);
    if (res.status !== 200) {
      const json = await res.json().catch((_) => ({}));
      console.error('failed to get gsheets data: ', json);
      throw new Error(
        `Failed to fetch Google Sheets data - got status code ${res.status}`
      );
    }
    return res.arrayBuffer().then((arr) => new Uint8Array(arr));
  }
}


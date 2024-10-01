import { IntegrationTypes } from '@decipad/editor-types';
import { Options, Runner } from './runner';
import { assert } from '@decipad/utils';
import { importFromNotion, importFromUnknownJson } from '@decipad/import';
import { getNotebookStore } from '@decipad/notebook-state';
import { pushResultToComputer } from '@decipad/computer-utils';

type T = 'notion';
type O = Omit<IntegrationTypes.NotionBlockIntegration, 'type'>;

export class NotionRunner extends Runner<T, O> {
  public type = 'notion' as const;

  public resourceName: string | undefined = undefined;

  public assertedOptions(): Pick<Options<'notion', O>, 'runner' | 'importer'> {
    assert(this.options.runner.notionUrl != null);

    return this.options as Pick<Options<'notion', O>, 'runner' | 'importer'>;
  }

  protected fetchData(): Promise<Uint8Array> {
    throw new Error('Method not implemented.');
  }

  override async import(): Promise<string | undefined | Error> {
    assert(this.name != null);
    const options = this.assertedOptions();

    const computer = getNotebookStore(this.padId).getState().computer!;

    const json = await fetch(options.runner.notionUrl).then((res) =>
      res.json()
    );
    const [importedNotion] = importFromNotion(json);

    const result = await importFromUnknownJson(computer, importedNotion, {});
    await pushResultToComputer(computer, this.id, this.name, result);
    return this.id;
  }
}

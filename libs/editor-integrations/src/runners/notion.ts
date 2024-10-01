import { IntegrationTypes } from '@decipad/editor-types';
import { Options, PartialOptions, Runner } from './runner';
import { assert } from '@decipad/utils';
import { importFromNotion, importFromUnknownJson } from '@decipad/import';
import { getNotebookStore } from '@decipad/notebook-state';
import { pushResultToComputer } from '@decipad/computer-utils';

type T = 'notion';
type O = Omit<IntegrationTypes.NotionBlockIntegration, 'type'>;

export class NotionRunner extends Runner<T, O> {
  public type = 'notion' as const;

  public resourceName: string | undefined = undefined;

  public assertOptions(
    opts: Pick<PartialOptions<'notion', O>, 'runner' | 'importer'>
  ): asserts opts is Options<'notion', O> {
    assert(opts.runner.notionUrl != null);
  }

  protected fetchData(): Promise<Uint8Array> {
    throw new Error('Method not implemented.');
  }

  override async import(): Promise<string | undefined | Error> {
    assert(this.name != null);
    this.assertOptions(this.options);

    const computer = getNotebookStore(this.padId).getState().computer!;

    const json = await fetch(this.options.runner.notionUrl).then((res) =>
      res.json()
    );
    const [importedNotion] = importFromNotion(json);

    const result = await importFromUnknownJson(computer, importedNotion, {});
    await pushResultToComputer(computer, this.id, this.name, result);
    return this.id;
  }
}

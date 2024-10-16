import { assert, assertInstanceOf } from '@decipad/utils';
import { Options, Runner } from './runner';
import { IntegrationTypes } from '@decipad/editor-types';
import { getNotebookStore } from '@decipad/notebook-state';
import DeciNumber, { safeNumberForPrecision } from '@decipad/number';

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

  private getQueryWithParameters(): string {
    const computer = getNotebookStore(this.padId!).getState().computer!;

    const options = this.assertedOptions();

    let { query } = options.runner;

    const parameters = options.runner.query.matchAll(varIdentifierRegex);
    const parametersMap = options.runner.parameters;

    for (const [bracedParameter, parameter] of parameters) {
      assert(parametersMap != null);

      const blockId = parametersMap[parameter];
      if (blockId == null) {
        throw new Error(`Missing argument for "${parameter}"`);
      }
      const computerResult = computer.getBlockIdResult(blockId);
      assert(
        computerResult != null && computerResult.type !== 'identified-error'
      );

      const { result } = computerResult;

      switch (result.type.kind) {
        case 'boolean':
          assert(typeof result.value === 'boolean');
          query = query.replaceAll(bracedParameter, String(result.value));
          break;
        case 'number':
          assertInstanceOf(result.value, DeciNumber);
          const [, numberValue] = safeNumberForPrecision(result.value);

          query = query.replaceAll(bracedParameter, String(numberValue));
          break;
        case 'string':
          assert(typeof result.value === 'string');
          query = query.replaceAll(bracedParameter, `'${result.value}'`);

          break;
        case 'date':
          assert(typeof result.value !== 'bigint');
          const date = new Date(Number(result.value));

          query = query.replaceAll(bracedParameter, `'${date.toISOString()}'`);
          break;
        default:
          throw new Error(
            'Cannot use any other type in query parameterisation.'
          );
      }
    }

    return query;
  }

  protected async fetchData(): Promise<Uint8Array> {
    const options = this.assertedOptions();

    const res = await fetch(options.runner.url, {
      body: this.getQueryWithParameters(),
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

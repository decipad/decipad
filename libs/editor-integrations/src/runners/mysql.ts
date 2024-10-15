import { assert } from '@decipad/utils';
import { Options, Runner } from './runner';
import { IntegrationTypes } from '@decipad/editor-types';
import { getVariablesFromComputer } from '@decipad/computer-utils';
import { getNotebookStore } from '@decipad/notebook-state';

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

  private injectedQuery(): string {
    const options = this.assertedOptions();
    const computer = getNotebookStore(this.padId).getState().computer!;

    const variables = getVariablesFromComputer(computer);
    const identifiers = [...options.runner.query.matchAll(varIdentifierRegex)];

    return identifiers.reduceRight((query, identifier) => {
      const offset = identifier.index;
      if (offset === undefined) {
        return query;
      }
      const variableName = identifier[1];
      const variable = variables[variableName];
      if (!variable) {
        throw new Error(`Variable ${variable} is not defined.`);
      }
      const fullMatch = identifier[0];

      let variableString: string;
      switch (typeof variable) {
        case 'string': {
          variableString = `'${variable.replace(/'/g, "''")}'`;
          break;
        }
        case 'number':
        case 'boolean': {
          variableString = variable.toString();
          break;
        }
        case 'object': {
          if ((variable as any) instanceof Date) {
            variableString = `'${(variable as Date).toISOString()}'`;
            break;
          }

          throw new Error(`Variable ${variableName} has wrong type.`);
        }
        default: {
          throw new Error(`Variable ${variableName} has wrong type.`);
        }
      }

      return `${query.slice(0, offset)}${variableString}${query.slice(
        offset + fullMatch.length
      )}`;
    }, options.runner.query);
  }

  protected async fetchData(): Promise<Uint8Array> {
    const options = this.assertedOptions();
    const res = await fetch(options.runner.url, {
      body: this.injectedQuery(),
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

    return res.arrayBuffer().then((res) => new Uint8Array(res));
  }
}

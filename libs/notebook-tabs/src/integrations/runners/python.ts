import { assert, BackendUrl } from '@decipad/utils';
import { Options, PartialOptions, Runner } from './runner';
import { Computer } from '@decipad/computer-interfaces';
import { ErrorMessageType, ResultMessageType, SafeJs } from '@decipad/safejs';
import DeciNumber, { safeNumberForPrecision } from '@decipad/number';
import { codePlaceholder } from '@decipad/editor-utils';
import { importFromJSONAndCoercions } from '@decipad/import';
import { pushResultToComputer } from '@decipad/computer-utils';
import { IntegrationTypes } from '@decipad/editor-types';
import { Result, Unknown } from '@decipad/language-interfaces';
import { Subject } from 'rxjs';

const MAX_WORKER_RETURN_LENGTH = 1_000_000_000;

type T = 'python';
type O = Omit<IntegrationTypes.PythonBlockIntegration, 'type'>;

export class PythonRunner extends Runner<T, O> {
  public readonly type = 'python' as const;

  public resourceName: string | undefined = undefined;
  private worker: SafeJs;

  public logs: Subject<ResultMessageType | ErrorMessageType> = new Subject();

  public assertedOptions(): Pick<Options<T, O>, 'runner' | 'importer'> {
    assert(
      this.options.importer.isFirstHeaderRow !== undefined &&
        this.options.runner.code !== undefined
    );

    return this.options as Pick<Options<T, O>, 'runner' | 'importer'>;
  }

  public intoIntegrationType(): IntegrationTypes.IntegrationTypes {
    const options = this.assertedOptions();
    return {
      type: 'python',
      ...options.runner,
    };
  }

  public getUsedVariableIds(): Array<string> {
    // TODO: Python integrations can actually use deci variables.
    return [];
  }

  constructor(id: string, opts: PartialOptions<T, O>) {
    super(id, opts);
    this.options.runner.code ??= codePlaceholder();

    this.worker = new SafeJs(
      (m) => {
        this.logs.next(m);
      },
      (m) => {
        this.logs.next(m);
      },
      {
        fetchProxyUrl: BackendUrl.fetchProxy(this.padId).toString(),
        maxWorkerReturn: MAX_WORKER_RETURN_LENGTH,
      }
    );
  }

  protected fetchData(): Promise<Uint8Array> {
    throw new Error('not used here');
  }

  private getComputerVariables(computer: Computer): Record<string, any> {
    const notebookResults = computer.results$.get();
    const resultMap: Record<string, any> = {};

    for (const res of Object.values(notebookResults.blockResults)) {
      if (res.type === 'identified-error') {
        continue;
      }

      const varName = computer.getSymbolDefinedInBlock(res.id);
      if (varName == null) {
        continue;
      }

      switch (res.result.type.kind) {
        case 'string':
        case 'boolean': {
          resultMap[varName] = res.result.value?.valueOf();
          break;
        }
        case 'number': {
          const [, valOf] = safeNumberForPrecision(
            res.result.value as DeciNumber
          );
          resultMap[varName] = valOf;
          break;
        }
      }
    }

    return resultMap;
  }

  override async import(computer: Computer): Promise<string> {
    assert(this.name !== undefined);
    const options = this.assertedOptions();
    const wrappedCode = `async () => {\n  if (!self.pyodide) {\n    importScripts('https://cdn.jsdelivr.net/pyodide/v0.23.4/full/pyodide.js');\n    self.pyodide = await loadPyodide();\n  }\n  const vars = arguments[0] || {};\n  Object.entries(vars).forEach(([k,v]) => self.pyodide.globals.set(k, v));\n  const result = await self.pyodide.runPythonAsync(\`${options.runner.code}\`);\n  return result;\n}`;
    const value = await this.worker.execute(wrappedCode, this.getComputerVariables(computer));

    if (value instanceof Error || value == null) {
      const errorResult: Result.Result = {
        type: {
          kind: 'type-error',
          errorCause: {
            errType: 'free-form',
            message:
              value instanceof Error ? value.message : 'Nothing returned from Python.',
          },
        },
        value: Unknown,
      };

      await pushResultToComputer(computer, this.id, this.name, errorResult);

      return this.id;
    }
    const result = await importFromJSONAndCoercions(computer, value, []);
    await pushResultToComputer(computer, this.id, this.name, result);
    return this.id;
  }

  override clean() {
    this.worker.kill();
  }
}

import { assert } from "@decipad/utils";
import { Options, PartialOptions, Runner } from "./runner";
import { Importer } from "@decipad/compute-backend-js";
import { CSVIntegration } from "libs/editor-types/src/integrations";

type T = "csv";
type O = Omit<CSVIntegration, "type">;
export class CSVRunner extends Runner<T, O> {
  public readonly type = "csv" as const;

  public resourceName: string | undefined = undefined;

  protected assertOptions(opts: Pick<PartialOptions<T, O>, "runner" | "importer">): asserts opts is Options<T, O> {
    assert(opts.importer.isFirstHeaderRow !== undefined && opts.runner.csvUrl !== undefined);
  }


  protected fetchData(): Promise<Uint8Array> {
    this.assertOptions(this.options);
    return fetch(this.options.runner.csvUrl)
      .then((res) => res.arrayBuffer())
      .then((res) => new Uint8Array(res));
  }

}

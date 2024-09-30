import { dateSpecificityToWasm, Importer, ImportOptions } from "@decipad/compute-backend-js";
import { SimpleTableCellType, TableCellType } from "@decipad/editor-types";
import { getNotebookStore } from "@decipad/notebook-state";
import { hydrateType } from "@decipad/remote-computer";
import { assert } from "@decipad/utils";
import { DeepReadonly } from "utility-types";

type TypeMap = Record<
  string,
  | {
    type?: SimpleTableCellType | undefined;
    desiredName?: string | undefined;
  }
  | undefined
>;



type ImporterTypes = Importer["type"];
export type Options<T extends ImporterTypes, O extends Record<string, any>> = {
  name?: string,
  /** Options specific to the WASM-land importer */
  importer: Omit<GenericImportOptions<T>["importer"], "type">,
  /** Options specific to the JS-land runner */
  runner: O,
  padId: string,
  /** Desired column types for inference.
   *
   * If a column is not defined, its type will be guessed.
   * If this field is `undefined`, every column's type will be guessed. */
  types?: TypeMap
};

export type PartialOptions<T extends ImporterTypes, O extends Record<string, any>> = Omit<Options<T, O>, "importer" | "runner"> & {
  importer: Partial<Options<T, O>["importer"]>,
  runner: Partial<Options<T, O>["runner"]>,
};
type GenericImportOptions<T extends ImporterTypes> = ImportOptions & { importer: Extract<Importer, { type: T }> };
export abstract class Runner<T extends ImporterTypes, O extends Record<string, any>> {
  public readonly abstract type: T;
  protected _types: TypeMap;

  public name: string | undefined;
  protected _id: string;
  public get id(): string { return this._id; };

  protected padId: string;
  public options: Pick<PartialOptions<T, O>, "runner" | "importer">;

  private rawResult: string;

  constructor(id: string, { name, types, importer, padId, runner }: PartialOptions<T, O>) {
    this.name = name;
    this._id = id;

    this._types = types ?? {};
    this.options = { importer, runner };
    this.padId = padId;

    this.rawResult = '';
    if (types != null) {
      this.setTypes(types);
    }
  }

  public setTypes(types: TypeMap): void {
    for (const [columnName, columnType] of Object.entries(types)) {
      if (columnType == null) {
        continue;
      }

      this._types[columnName] = {
        type:
          columnType.type &&
          (hydrateType(columnType.type) as SimpleTableCellType),
      };
    }
  }
  public setColumnType(
    name: string,
    type: SimpleTableCellType | undefined
  ): void {
    const existingType = this._types[name];

    this._types[name] = {
      desiredName: existingType?.desiredName,
      type: type && (hydrateType(type) as SimpleTableCellType),
    };
  }


  public get types(): TypeMap { return this._types; }
  public getSubscribeTypes(): Record<number, TableCellType> {
    const typeRecord: Record<number, TableCellType> = {};

    // FIXME: impl
    //for (const columnType of Object.values(this.types)) {
    //  if (columnType.type == null) {
    //    continue;
    //  }
    //
    //  typeRecord[columnType.order] = columnType.type;
    //}

    return typeRecord;

  }
  protected abstract fetchData(): Promise<Uint8Array>;
  protected abstract assertOptions(opts: Pick<PartialOptions<T, O>, "runner" | "importer">): asserts opts is Options<T, O>;

  public async import(): Promise<string | undefined | Error> {
    assert(!!this.name);
    this.assertOptions(this.options);

    const computer = getNotebookStore(this.padId).getState().computer!;
    const data = await this.fetchData();
    return computer.importExternalData({
      data,
      name: this.name,
      id: this._id,
      importOptions: {
        importer: { type: this.type, ...this.options.importer },
        column_types: Object.fromEntries(
          Object.entries(this._types).map(([k, v]) => {
            if (!v || !v.type) return [k, { type: 'string' }];
            const { type: t } = v;
            switch (t.kind) {
              case 'date':
                return [
                  k,
                  {
                    type: t.kind,
                    specificity: dateSpecificityToWasm(t.date),
                  },
                ];
              case 'string':
              case 'number':
              case 'boolean':
                return [k, { type: t.kind }];
              default:
                return [k, { type: 'string' }];
            }
          })
        ),
      },
      metaColumnOptions: Object.fromEntries(
        Object.entries(this._types).map(([k, v]) => {
          if (!v) return [k, undefined];
          const { type, desiredName } = v;
          return [
            k,
            {
              unit: type && 'unit' in type ? type.unit ?? undefined : undefined,
              desiredName,
            },
          ];
        })
      ),

    });
  }

}

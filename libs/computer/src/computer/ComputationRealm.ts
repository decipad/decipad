import {
  AST,
  ColumnLike,
  ExternalDataMap,
  isColumnLike,
  makeContext as makeInferContext,
  Realm,
  stringifyDate,
  Table,
  Type,
  Value,
} from '@decipad/language';
import type { IdentifiedResult } from '../types';
import {
  getStatementsToEvict,
  GetStatementsToEvictArgs,
} from '../caching/getStatementsToEvict';
import { getExprRef } from '../exprRefs';
import { getDefinedSymbolAt, parseDefName } from '../utils';

export type CacheContents = {
  result: IdentifiedResult;
  value: Value | undefined;
};

export class ComputationRealm {
  inferContext = makeInferContext();
  interpreterRealm = new Realm(this.inferContext);
  locCache = new Map<string, CacheContents>();
  errorLocs = new Set<string>();

  setExternalData(externalData: ExternalDataMap) {
    this.interpreterRealm.externalData = externalData;
    this.inferContext.externalData = externalData;
  }

  evictCache({ oldBlocks, ...rest }: GetStatementsToEvictArgs) {
    for (const loc of this.errorLocs) {
      this.evictStatement(oldBlocks, loc);
    }

    for (const blockId of getStatementsToEvict({ oldBlocks, ...rest })) {
      this.evictStatement(oldBlocks, blockId);
    }
  }

  evictStatement(program: AST.Block[], blockId: string) {
    this.errorLocs.delete(blockId);
    this.locCache.delete(blockId);

    const sym = getDefinedSymbolAt(program, blockId);
    if (sym) {
      const [type, name] = parseDefName(sym);

      if (type === 'var') {
        this.interpreterRealm.stack.delete(name, 'global');
        this.inferContext.stack.delete(name, 'global');
      } else {
        this.interpreterRealm.functions.delete(name);
        this.inferContext.functionDefinitions.delete(name);
      }
    }

    this.interpreterRealm.stack.delete(getExprRef(blockId));
    this.inferContext.stack.delete(getExprRef(blockId));
  }

  getFromCache(loc: string) {
    return this.locCache.get(loc) ?? null;
  }

  /** Retrieve labels (first column) for each table, indexed by table name. */
  getIndexLabels(): Map<string, string[]> {
    const labels = new Map();

    const addLabels = (name: string, column?: ColumnLike, cellType?: Type) => {
      if (!column || !cellType) {
        return;
      }

      const data = column.getData();

      if (cellType.type === 'string' || cellType.type === 'number') {
        labels.set(
          name,
          (data as string[]).map((s) => String(s))
        );
      }

      const { date } = cellType;
      if (date) {
        labels.set(
          name,
          (data as bigint[]).map((d) => stringifyDate(d, date))
        );
      }
    };

    for (const [
      name,
      type,
    ] of this.inferContext.stack.globalVariables.entries()) {
      const table = this.interpreterRealm.stack.get(name, 'global');

      if (table instanceof Table) {
        addLabels(name, table.columns[0], type.columnTypes?.[0]);
      } else if (table != null && isColumnLike(table)) {
        addLabels(name, table, type.cellType ?? undefined);
      }
    }

    return labels;
  }

  addToCache(loc: string, result: CacheContents) {
    if (result.result?.result?.type?.kind !== 'type-error') {
      this.locCache.set(loc, result);
    } else {
      this.errorLocs.add(loc);
    }
  }
}

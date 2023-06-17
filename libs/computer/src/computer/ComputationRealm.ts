import {
  AST,
  ColumnLikeValue,
  ExternalDataMap,
  isColumnLike,
  makeContext as makeInferContext,
  Realm,
  sortValue,
  stringifyDate,
  Table,
  Type,
  Value,
} from '@decipad/language';
import { all, map } from '@decipad/generator-utils';
import {
  getStatementsToEvict,
  GetStatementsToEvictArgs,
} from '../caching/getStatementsToEvict';
import { IdentifiedResult, ProgramByBlock } from '../types';
import { getDefinedSymbol } from '../utils';
import { getResultGenerator } from '../utils/getResultGenerator';
import {
  clearCachedResult,
  getCachedResult,
  setCachedResult,
} from '../caching/cache';
import { createComputerStats } from './computerStats';

export type CacheContents = {
  result: IdentifiedResult;
  value?: Value;
};

export class ComputationRealm {
  inferContext = makeInferContext();
  interpreterRealm = new Realm(this.inferContext);
  errorLocs = new Set<string>();
  epoch = 0n;
  stats = createComputerStats(this.inferContext, this.interpreterRealm);

  setExternalData(externalData: ExternalDataMap) {
    this.interpreterRealm.externalData = externalData;
    this.inferContext.externalData = externalData;
  }

  evictCache({ oldBlocks, ...rest }: GetStatementsToEvictArgs) {
    for (const loc of this.errorLocs) {
      this.evictStatement(oldBlocks.map, loc);
    }

    for (const blockId of getStatementsToEvict({ oldBlocks, ...rest })) {
      this.evictStatement(oldBlocks.map, blockId);
    }
  }

  evictStatement(program: ProgramByBlock, blockId: string) {
    this.errorLocs.delete(blockId);
    const block = program.get(blockId);
    if (block) {
      clearCachedResult(block);

      const sym = getDefinedSymbol(block.args[0]);
      if (sym) {
        this.interpreterRealm.stack.delete(sym, 'global');
        this.inferContext.stack.delete(sym, 'global');
        this.interpreterRealm.functions.delete(sym);
        this.interpreterRealm.clearCacheForSymbols([sym]);
        this.inferContext.functionDefinitions.delete(sym);
      }
    }
  }

  getFromCache(block: AST.Block | undefined) {
    return getCachedResult(block);
  }

  addToCache(block: AST.Block, result: CacheContents) {
    if (result.result?.result?.type?.kind !== 'type-error') {
      setCachedResult(block, result);
    } else {
      this.errorLocs.add(block.id);
    }
  }

  /** Retrieve labels (first column) for each table, indexed by table name. */
  async getIndexLabels(): Promise<Map<string, string[]>> {
    const labels = new Map();

    const addLabels = async (
      name: string,
      column?: ColumnLikeValue,
      cellType?: Type
    ) => {
      if (!column || !cellType) {
        return;
      }

      const data = getResultGenerator(await column.getData());

      if (cellType.type === 'string' || cellType.type === 'number') {
        labels.set(name, await all(map(data(), String)));
      }

      const { date } = cellType;
      if (date) {
        labels.set(
          name,
          await all(
            map(data(), (d) =>
              stringifyDate(d as bigint | symbol | undefined, date)
            )
          )
        );
      }
    };

    for (const [
      name,
      type,
    ] of this.inferContext.stack.globalVariables.entries()) {
      const tableOrColumn = this.interpreterRealm.stack.get(name, 'global');

      if (tableOrColumn instanceof Table) {
        const tableType = this.inferContext.stack.get(name, 'global');
        if (tableType) {
          const [sortedTableType, sortedTableValue] = sortValue(
            tableType,
            tableOrColumn
          );
          // eslint-disable-next-line no-await-in-loop
          await addLabels(
            name,
            sortedTableValue.columns[0],
            sortedTableType.columnTypes?.[0]
          );
        }
      } else if (tableOrColumn != null && isColumnLike(tableOrColumn)) {
        // eslint-disable-next-line no-await-in-loop
        await addLabels(
          type.indexedBy ?? name,
          tableOrColumn,
          type.cellType ?? undefined
        );
      }
    }

    return labels;
  }
}

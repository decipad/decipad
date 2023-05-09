import { BehaviorSubject } from 'rxjs';
import { defaultComputerResults } from '../computer/defaultComputerResults';
import type {
  IdentifiedError,
  IdentifiedResult,
  NotebookResultStream,
  NotebookResults,
} from '../types';
import { BlockResultStream } from './types';
import { defaultBlockResults } from './defaultBlockResults';

export class ResultStreams {
  global: NotebookResultStream = new BehaviorSubject(defaultComputerResults);
  private blocks: Map<string, BlockResultStream> = new Map();

  block(blockId: string): BlockResultStream {
    let blockResult$: BlockResultStream | undefined = this.blocks.get(blockId);
    if (!blockResult$) {
      blockResult$ = new BehaviorSubject<IdentifiedResult | IdentifiedError>(
        defaultBlockResults(blockId)
      );
      this.blocks.set(blockId, blockResult$);
    }
    return blockResult$;
  }

  pushResults(results: NotebookResults) {
    for (const [blockId, blockResult] of Object.entries(results.blockResults)) {
      this.block(blockId).next(blockResult);
    }
    this.global.next(results);
  }
}

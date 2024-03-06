import {
  ColIndex,
  ImportElementSource,
  LiveQueryElement,
  TableCellType,
} from '@decipad/editor-types';
import { formatError } from '@decipad/format';
import { ImportResult } from '@decipad/import';
import { deserializeResult } from '@decipad/editor-utils';
import { isFatalError } from './utils';
import { createLiveConnectionWorker } from './createLiveConnectionWorker';
import { Observable } from 'rxjs';
import { Unsubscribe } from './types';

export interface LiveConnectionResponseResult {
  error?: Error;
  result?: ImportResult;
}

export type LiveConnectionResponseResultObservable =
  Observable<LiveConnectionResponseResult>;

export interface LiveConnectionProps {
  url: string;
  proxy?: string;
  options?: RequestInit;
  source?: ImportElementSource;
  useFirstRowAsHeader?: boolean;
  columnTypeCoercions: Record<ColIndex, TableCellType>;
  maxCellCount?: number;
  jsonPath?: string;
  delimiter?: string;
  liveQuery?: LiveQueryElement;
}

export const createLiveConnectionWorkerResponseStream = ({
  url,
  proxy,
  source,
  options,
  useFirstRowAsHeader,
  columnTypeCoercions,
  maxCellCount,
  jsonPath,
  delimiter,
  liveQuery,
}: LiveConnectionProps): LiveConnectionResponseResultObservable => {
  return new Observable((subscriber) => {
    let terminated = false;
    let unsubscribe: Unsubscribe | undefined;

    const notify = (result: LiveConnectionResponseResult) => {
      if (!terminated) {
        subscriber.next(result);
      }
    };

    const w = createLiveConnectionWorker();
    subscriber.add(() => {
      // termination
      w.then(async (worker) => {
        terminated = true;
        unsubscribe?.();
        worker.terminate();
      }).catch((e) => {
        console.error('Error unsubscribing', e);
      });
    });
    w.then(async (worker) => {
      worker.worker.addEventListener('error', (ev) => {
        if (!isFatalError(ev.message)) {
          return;
        }
        console.error('Error detected on worker', ev);
        notify({ error: new Error(ev.message) });
      });

      unsubscribe = await worker.subscribe(
        {
          url,
          proxy,
          options,
          source,
          useFirstRowAsHeader,
          columnTypeCoercions,
          maxCellCount,
          jsonPath,
          delimiter,
          liveQuery,
        },
        (error, result) => {
          if (error) {
            if (isFatalError(error.message)) {
              notify({ error });
              return;
            }
          }
          if (result) {
            if (result.result?.type.kind === 'type-error') {
              notify({
                error: new Error(
                  formatError('en-US', result.result.type.errorCause)
                ),
              });
            } else if (result.result) {
              notify({
                result: {
                  ...result,
                  result: deserializeResult(result.result),
                },
              });
            }
          }
        }
      );
    }).catch((e) => {
      notify({ error: e });
    });
  });
};

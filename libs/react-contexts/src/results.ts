import React, { ReactNode, useEffect, useState } from 'react';
import { distinctUntilChanged, EMPTY, map, Observable, switchMap } from 'rxjs';
import { dequal } from 'dequal';

import {
  IdentifiedResult,
  delayErrors,
  defaultComputerResults,
  Computer,
  NotebookResults,
  IdentifiedError,
} from '@decipad/computer';
import { ComputerContextProvider, useComputer } from './computer';

/** A computer provider with a value for tests */
export const TestResultsProvider: React.FC<
  Partial<NotebookResults> & { children?: ReactNode }
> = ({ children, ...contextItem }) => {
  const computer = new Computer();
  computer.results.next({
    ...defaultComputerResults,
    ...contextItem,
  });
  return React.createElement(ComputerContextProvider, { computer }, children);
};

/**
 * Obtain a code line's result from the results context.
 * Errors are debounced if the cursor is in this line, for UX reasons.
 * */
export const useResult = (
  blockId: string,
  element?: Element | null
): IdentifiedError | IdentifiedResult | undefined => {
  const subject = useComputer().results;
  const [retResult, setRetResult] = useState<
    IdentifiedResult | IdentifiedError | undefined
  >(() => subject.getValue().blockResults[blockId]);

  useEffect(() => {
    const resultHere$ = subject.pipe(
      map(({ blockResults, cursorBlockId }) => {
        const result = blockResults[blockId];
        const needsDelay =
          cursorBlockId === blockId &&
          (result == null ||
            result.error != null ||
            result.result.type.kind === 'type-error');

        return { result, needsDelay };
      }),
      distinctUntilChanged((a, b) => dequal(a, b))
    );

    const sub = resultHere$
      .pipe(
        delayErrors({
          shouldDelay$: resultHere$.pipe(map(({ needsDelay }) => needsDelay)),
        }),
        pauseWhenOffScreen(element)
      )
      .subscribe(({ result }) => {
        setRetResult(result);
      });

    return () => {
      sub.unsubscribe();
    };
  }, [subject, blockId, element]);

  return retResult;
};

const pauseWhenOffScreen =
  (target?: Element | null) =>
  <T>(results$: Observable<T>) => {
    if (!target || typeof IntersectionObserver === 'undefined') {
      return results$;
    }

    const onScreen$ = new Observable<boolean>((subscriber) => {
      const options = { rootMargin: '100px' };

      const observer = new IntersectionObserver(([intersection]) => {
        subscriber.next(intersection.isIntersecting);
      }, options);

      observer.observe(target);
      return () => {
        observer.disconnect();
      };
    });

    return onScreen$.pipe(
      switchMap((onScreen) => (onScreen ? results$ : EMPTY))
    );
  };

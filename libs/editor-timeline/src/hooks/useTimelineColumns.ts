import { Result, SerializedType } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
import { TimelineElement } from 'libs/editor-types/src/timeline';
import { useEffect, useMemo, useState } from 'react';

export interface ColumnResult {
  name: string;
  blockId?: string;
  type: SerializedType;
  value?: NonNullable<Result.OneResult[]>;
}

export interface UseTimelineColumnsResult {
  columnResults: Array<ColumnResult | undefined>;
}

export const useTimelineColumns = (
  element: TimelineElement
): UseTimelineColumnsResult => {
  const computer = useComputer();
  const columnSources = useMemo(
    () => element.children[1].children,
    [element.children]
  );

  const [columnResults, setColumnResults] = useState<
    Array<ColumnResult | undefined>
  >([]);

  useEffect(() => {
    if (columnSources.length < columnResults.length) {
      setColumnResults(columnResults.slice(0, columnSources.length));
    }
  }, [columnResults, columnSources.length]);

  useEffect(() => {
    const subscriptions = columnSources.map((columnSource, columnId) =>
      computer.getBlockIdResult$
        .observe(columnSource.sourceBlockId)
        .subscribe((result) => {
          setColumnResults((oldResults) => {
            const newResults = [...oldResults];
            newResults[columnId] = result?.result
              ? {
                  name:
                    computer.getSymbolDefinedInBlock(
                      columnSource.sourceBlockId
                    ) ?? 'unknown',
                  blockId: columnSource.sourceBlockId,
                  type: result.result.type,
                  value:
                    (result.result.value as Result.OneResult[]) ?? undefined,
                }
              : undefined;
            return newResults;
          });
        })
    );

    return () => {
      for (const sub of subscriptions) {
        sub.unsubscribe();
      }
    };
  }, [columnSources, computer, computer.getBlockIdResult$]);

  return {
    columnResults,
  };
};

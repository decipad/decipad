import { ELEMENT_CODE_LINE_V2, MyEditor } from '@decipad/editor-types';
import { EditorChangeContext } from '@decipad/react-contexts';
import { noop } from '@decipad/utils';
import { dequal } from 'dequal';
import {
  ReactNode,
  createContext,
  useState,
  useMemo,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from 'react';
import {
  combineLatestWith,
  debounceTime,
  distinctUntilChanged,
  map,
  Observable,
  Subject,
} from 'rxjs';

const blockTypes = new Set([ELEMENT_CODE_LINE_V2]);

/** Finds contiguous groups of blocks with type {blockTypes},
 * each of which will mount a NameLengthSynchronizationProvider,
 * And makes sure that the lengths of the names in each group are synchronized.
 */
export const NameLengthSynchronizationProvider = ({
  editor,
  children,
}: {
  editor: MyEditor;
  children: ReactNode;
}) => {
  const measuredLengths = useRef(new Map<string, number>());
  const [targetLengths, setTargetLengths] = useState(new Map<string, number>());

  const [updatedLength$] = useState(() => new Subject<undefined>());
  const editorChange$ = useContext(EditorChangeContext);

  useEffect(() => {
    const contiguousGroupsOfSynchronizedBlocks$: Observable<
      ReturnType<typeof getContiguousGroups>
    > = editorChange$.pipe(
      debounceTime(100),
      map(() => getContiguousGroups(editor)),
      distinctUntilChanged(dequal)
    );

    const sub = contiguousGroupsOfSynchronizedBlocks$
      .pipe(
        // Take in signals of new lengths
        combineLatestWith(updatedLength$),
        map(([groups]) => {
          return new Map<string, number>(
            groups.flatMap(({ memberIds }) => {
              const lengths = memberIds.map(
                (id) => measuredLengths.current.get(id) ?? 0
              );
              const maxLength = Math.max(...lengths);
              return memberIds.map((id) => [id, maxLength]);
            })
          );
        })
      )
      .subscribe(setTargetLengths);

    return () => sub.unsubscribe();
  }, [editor, editorChange$, updatedLength$]);

  const setMeasuredLength = useCallback(
    (blockId: string, length: number | undefined) => {
      if (length != null) {
        measuredLengths.current.set(blockId, length);
      } else {
        measuredLengths.current.delete(blockId);
      }

      updatedLength$.next(undefined);
    },
    []
  );

  const context = useMemo(
    () => ({ targetLengths, setMeasuredLength }),
    [targetLengths, setMeasuredLength]
  );

  return (
    <NameSyncContext.Provider value={context}>
      {children}
    </NameSyncContext.Provider>
  );
};

export const NameSyncContext = createContext({
  targetLengths: new Map<string, number>(),
  setMeasuredLength: noop as (
    blockId: string,
    newLength: number | undefined
  ) => void,
});

/** Groups children into contiguous groups of {blockTypes}-type blocks. */
function getContiguousGroups(editor: MyEditor) {
  const groups = [] as { memberIds: string[] }[];
  let inGroup = false;

  for (const block of editor.children) {
    if (!blockTypes.has(block.type)) {
      inGroup = false;
      continue;
    }

    if (!inGroup) {
      inGroup = true;
      groups.push({ memberIds: [block.id] });
    } else {
      groups[groups.length - 1].memberIds.push(block.id);
    }
  }

  return groups;
}

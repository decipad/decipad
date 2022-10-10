import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  distinctUntilChanged,
  map,
  merge,
  Observable,
  concatMap,
  from,
  debounceTime,
} from 'rxjs';
import { MyElement, useTEditorRef } from '@decipad/editor-types';
import { findNode, findNodePath, TNodeEntry } from '@udecode/plate';
import { Path } from 'slate';
import { dequal } from 'dequal';
import { getDefined, identity } from '@decipad/utils';
import { BlockChangeContext } from '@decipad/react-contexts';

type BlockId = string;

interface UseBlockSelectorOptions<T> {
  callback?: (newValue: T) => unknown;
  injectObservable?: Observable<undefined>;
  selectsPromise?: boolean;
  debounceMs?: number;
}

export function useBlockSelector<B extends MyElement, T>(
  element: B | BlockId | undefined,
  selector: (el: B, path: Path) => T,
  options: UseBlockSelectorOptions<T> = {}
): T | undefined {
  const {
    callback,
    injectObservable,
    selectsPromise = false,
    debounceMs = 100,
  } = options;
  const selectorRef = useRef(selector);

  useEffect(() => {
    if (selector !== selectorRef.current) {
      selectorRef.current = selector;
    }
  }, [selector]);

  const subject = getDefined(
    useContext(BlockChangeContext),
    'need to use this component inside a block change provider'
  );

  const editor = useTEditorRef();
  const getElement = useCallback((): TNodeEntry<B> | undefined => {
    if (typeof element === 'string') {
      return findNode<B>(editor, { match: { id: element } });
    }
    const path = element && findNodePath(editor, element);
    if (path) {
      return [element, path];
    }
    return undefined;
  }, [editor, element]);

  const [result, setResult] = useState<T | undefined>(() => {
    const el = getElement();
    return el && selectorRef.current(...el);
  });

  useEffect(() => {
    const el = getElement();
    if (!el) {
      return;
    }
    const sub1 = subject.subscribe(el[0]);

    if (!sub1) {
      return;
    }

    let obs = sub1.subject.pipe(
      map((elem) => selectorRef.current(...(elem as TNodeEntry<B>))),
      selectsPromise
        ? concatMap((v) => from(v as unknown as Promise<T>))
        : map(identity),
      debounceTime(debounceMs),
      distinctUntilChanged(dequal)
    );
    if (injectObservable) {
      obs = merge(obs, injectObservable);
    }

    const sub2 = obs.subscribe((newResult) => {
      setResult(newResult);
      if (callback) {
        callback(newResult);
      }
    });
    return () => {
      sub1.unsubscribe();
      sub2.unsubscribe();
    };
  }, [
    callback,
    debounceMs,
    getElement,
    injectObservable,
    selectsPromise,
    subject,
  ]);

  return result;
}
